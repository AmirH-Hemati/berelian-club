import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

import { Worker, UnrecoverableError, type Job } from "bullmq";

import type { SmsJobData } from "./sms.types.js";

import SmsCampaignModel from "../../modules/sms-campaigns/sms-campaign.model.js";
import { SmsRecipientLogModel } from "../../models/sms-recipient-log.model.js";

import { renderSmsTemplate } from "./sms.utils.js";
import { redisQueueConnection } from "../queues/redis-queue.connection.js";
import { SMS_QUEUE_NAME } from "./sms.queue.js";

import { SmsProvider, smsTemplateService } from "../../container/index.js";
import { attachWorkerLogger } from "../../utils/workerLogger.js";

const PROCESSING_TIMEOUT_MS = 15 * 60_000;

interface ClaimedRecipient {
  _id: mongoose.Types.ObjectId;
  source: "campaign" | "reminder";
  campaignId?: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  localId: string;
  processingToken: string;
}

// ======================================================
// Claim Recipient
// ======================================================

async function claimRecipient(
  localId: string,
): Promise<ClaimedRecipient | null> {
  const now = new Date();
  const processingToken = randomUUID();

  const log = await SmsRecipientLogModel.findOneAndUpdate(
    {
      localId,
      $or: [
        {
          status: "queued",
        },
        {
          status: "processing",
          processingAt: {
            $lte: new Date(now.getTime() - PROCESSING_TIMEOUT_MS),
          },
        },
      ],
    },
    {
      $set: {
        status: "processing",
        processingAt: now,
        processingToken,
      },
    },
    {
      returnDocument: "after",
    },
  ).lean();

  if (!log) {
    return null;
  }

  return {
    _id: log._id,
    source: log.source,
    campaignId: log.campaignId,
    userId: log.userId,
    localId: log.localId,
    processingToken,
  };
}

// ======================================================
// Release Recipient For Retry
// ======================================================

async function releaseRecipientForRetry(
  recipient: ClaimedRecipient,
  error: Error,
  providerStatus?: number,
  providerStatusMessage?: string,
) {
  await SmsRecipientLogModel.updateOne(
    {
      _id: recipient._id,
      status: "processing",
      processingToken: recipient.processingToken,
    },
    {
      $set: {
        status: "queued",
        errorMessage: error.message,
        providerStatus,
        providerStatusMessage,
      },
      $unset: {
        processingAt: 1,
        processingToken: 1,
      },
    },
  );
}

// ======================================================
// Finish Recipient
// ======================================================

async function finishRecipient(
  recipient: ClaimedRecipient,
  status: "sent" | "failed",
  updateData: Record<string, unknown> = {},
) {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const log = await SmsRecipientLogModel.findOneAndUpdate(
        {
          _id: recipient._id,
          status: "processing",
          processingToken: recipient.processingToken,
        },
        {
          $set: {
            status,
            ...updateData,
          },
          $unset: {
            processingAt: 1,
            processingToken: 1,
          },
        },
        {
          returnDocument: "after",
          session,
        },
      );

      if (!log) {
        return;
      }

      // فقط برای کمپین‌ها شمارنده‌ها آپدیت می‌شوند.
      if (log.source !== "campaign" || !log.campaignId) {
        return;
      }

      const campaign = await SmsCampaignModel.findById(log.campaignId).session(
        session,
      );

      if (!campaign) {
        throw new Error(
          `Campaign ${log.campaignId.toString()} not found while finishing SMS`,
        );
      }

      campaign.queuedCount = Math.max(0, campaign.queuedCount - 1);

      if (status === "sent") {
        campaign.sentCount += 1;
      } else {
        campaign.failedCount += 1;
      }

      if (campaign.queuedCount > 0) {
        campaign.status = "processing";
      } else if (campaign.failedCount > 0) {
        campaign.status = "failed";
        campaign.completedAt = new Date();
      } else if (campaign.sentCount >= campaign.totalRecipients) {
        campaign.status = "sent";
        campaign.completedAt = new Date();
      } else {
        campaign.status = "processing";
      }

      if (!campaign.startedAt) {
        campaign.startedAt = new Date();
      }

      await campaign.save({ session });
    });
  } finally {
    await session.endSession();
  }
}

// ======================================================
// Process SMS Job
// ======================================================

async function processSmsJob(job: Job<SmsJobData>) {
  const { recipientId, localId } = job.data;

  const isLastAttempt = job.attemptsMade + 1 >= (job.opts.attempts ?? 1);

  const recipient = await claimRecipient(localId);

  if (!recipient) {
    const existingLog = await SmsRecipientLogModel.findOne({
      localId,
    })
      .select("status")
      .lean();

    return {
      localId,
      recipientId,
      skipped: true,
      reason: existingLog?.status ?? "recipient-log-not-found",
    };
  }

  let result: Awaited<ReturnType<typeof SmsProvider.sendSms>>;

  try {
    let templateContent: string;

    // --------------------------------------------------
    // 1. گیرنده ارسال دستی قرارداد
    // --------------------------------------------------

    const manualRecipient =
      job.data.source === "reminder" &&
      job.data.reminderType === "contract_manual"
        ? job.data.recipient
        : undefined;

    // --------------------------------------------------
    // 2. گیرنده اضافی ریماندر خودکار قرارداد
    // --------------------------------------------------

    const extraRecipient =
      job.data.source === "reminder" &&
      job.data.reminderType === "contract_expiry"
        ? job.data.extraRecipient
        : undefined;

    // --------------------------------------------------
    // 3. دریافت متن قالب پیامک
    // --------------------------------------------------

    if (job.data.source === "campaign") {
      const campaign = await SmsCampaignModel.findById(job.data.campaignId)
        .select("templateSnapshot.content")
        .lean();

      if (!campaign) {
        throw new UnrecoverableError(
          `SMS campaign ${job.data.campaignId} not found`,
        );
      }

      templateContent = campaign.templateSnapshot.content;
    } else {
      templateContent = job.data.templateSnapshot.content;
    }

    // --------------------------------------------------
    // 4. دریافت متغیرهای کاربر مرجع
    // --------------------------------------------------

    // recipientId همیشه شناسه کاربری است که
    // اطلاعات قالب باید از او استخراج شود.
    //
    // برای گیرنده اضافی نیز این شناسه متعلق
    // به صاحب قرارداد است، نه مدیر.

    let variables: Record<string, string>;

    try {
      variables = await smsTemplateService.getUserVariables(recipientId);
    } catch (error) {
      throw new UnrecoverableError(
        error instanceof Error ? error.message : String(error),
      );
    }

    // --------------------------------------------------
    // 5. تعیین شماره مقصد پیش‌فرض
    // --------------------------------------------------

    let phoneNumber = variables.phoneNumber;

    // --------------------------------------------------
    // 6. ارسال دستی قرارداد
    // رفتار قبلی بدون تغییر
    // --------------------------------------------------

    if (manualRecipient) {
      phoneNumber = manualRecipient.phoneNumber;

      variables = {
        ...variables,

        recipientName: manualRecipient.recipientName,
        phoneNumber: manualRecipient.phoneNumber,
      };
    }

    // --------------------------------------------------
    // 7. گیرندگان اضافی ریماندر خودکار قرارداد
    // --------------------------------------------------

    if (extraRecipient) {
      // شماره مقصد واقعی، شماره گیرنده اضافی است.
      phoneNumber = extraRecipient.phoneNumber;

      // متغیرهای صاحب قرارداد بدون تغییر باقی می‌مانند.
      // فقط نام گیرنده واقعی را اضافه می‌کنیم.
      variables = {
        ...variables,
        recipientName: extraRecipient.recipientName,
      };
    }

    // --------------------------------------------------
    // 8. رندر متن قالب
    // --------------------------------------------------

    const message = renderSmsTemplate(templateContent, variables);

    // --------------------------------------------------
    // 9. اعتبارسنجی شماره مقصد
    // --------------------------------------------------

    if (!phoneNumber?.trim()) {
      throw new UnrecoverableError("Phone number is missing");
    }

    phoneNumber = phoneNumber.trim();

    // --------------------------------------------------
    // 10. ثبت متن نهایی و شماره واقعی مقصد در Log
    // --------------------------------------------------

    const updateResult = await SmsRecipientLogModel.updateOne(
      {
        _id: recipient._id,
        status: "processing",
        processingToken: recipient.processingToken,
      },
      {
        $set: {
          message,
          phoneNumber,
          errorMessage: null,
        },
      },
    );

    if (updateResult.matchedCount !== 1) {
      throw new UnrecoverableError(
        `SMS recipient ${localId} is no longer owned by this worker`,
      );
    }

    // --------------------------------------------------
    // 11. ارسال پیامک به شماره واقعی مقصد
    // --------------------------------------------------

    result = await SmsProvider.sendSms(phoneNumber, message, localId);
  } catch (err) {
    const error = err as Error & {
      code?: string;
      kavenegarStatus?: number;
      kavenegarStatusMessage?: string;
    };

    const isPermanentError =
      error.code === "SMS_PERMANENT_ERROR" ||
      error instanceof UnrecoverableError;

    const shouldFailPermanently = isPermanentError || isLastAttempt;

    if (shouldFailPermanently) {
      await finishRecipient(recipient, "failed", {
        providerStatus: error.kavenegarStatus,
        providerStatusMessage: error.kavenegarStatusMessage,
        errorMessage: error.message,
      });
    } else {
      await releaseRecipientForRetry(
        recipient,
        error,
        error.kavenegarStatus,
        error.kavenegarStatusMessage,
      );
    }

    if (isPermanentError) {
      throw new UnrecoverableError(error.message);
    }

    throw error;
  }

  // ----------------------------------------------------
  // 12. ثبت نتیجه ارسال
  // ----------------------------------------------------

  await finishRecipient(recipient, "sent", {
    providerMessageId: result.providerMessageId,
    providerStatus: result.providerStatus,
    providerStatusMessage: result.providerStatusMessage,
    sentAt: new Date(),
    errorMessage: null,
  });

  return {
    recipientId,
    localId,
    status: "sent",
  };
}

// ======================================================
// Create SMS Worker
// ======================================================

export function createSmsWorker() {
  const smsWorker = new Worker<SmsJobData>(SMS_QUEUE_NAME, processSmsJob, {
    connection: redisQueueConnection,
    concurrency: 5,
    limiter: {
      max: 5,
      duration: 1_000,
    },
  });

  // ثبت رویدادهای Worker با Pino
  attachWorkerLogger(smsWorker, SMS_QUEUE_NAME);

  return smsWorker;
}
