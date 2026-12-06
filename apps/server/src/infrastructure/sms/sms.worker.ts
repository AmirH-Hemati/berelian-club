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

const PROCESSING_TIMEOUT_MS = 15 * 60_000;

interface ClaimedRecipient {
  _id: mongoose.Types.ObjectId;
  source: "campaign" | "reminder";
  campaignId?: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  localId: string;
  processingToken: string;
}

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

  if (!log) return null;

  return {
    _id: log._id,
    source: log.source,
    campaignId: log.campaignId,
    userId: log.userId,
    localId: log.localId,
    processingToken,
  };
}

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

      if (!log) return;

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

    let variables;

    try {
      variables = await smsTemplateService.getUserVariables(recipientId);
    } catch (error) {
      throw new UnrecoverableError(
        error instanceof Error ? error.message : String(error),
      );
    }

    const message = renderSmsTemplate(templateContent, variables);

    const updateResult = await SmsRecipientLogModel.updateOne(
      {
        _id: recipient._id,
        status: "processing",
        processingToken: recipient.processingToken,
      },
      {
        $set: {
          message,
          phoneNumber: variables.phoneNumber,
          errorMessage: null,
        },
      },
    );

    if (updateResult.matchedCount !== 1) {
      throw new UnrecoverableError(
        `SMS recipient ${localId} is no longer owned by this worker`,
      );
    }

    result = await SmsProvider.sendSms(variables.phoneNumber, message, localId);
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

  // عمداً خارج از catch ارسال Provider قرار دارد.
  // اگر ثبت نتیجه در MongoDB خطا بدهد، آن خطا نباید به‌عنوان
  // خطای ارسال پیامک تفسیر و در RecipientLog ثبت شود.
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

export function createSmsWorker() {
  const smsWorker = new Worker<SmsJobData>(SMS_QUEUE_NAME, processSmsJob, {
    connection: redisQueueConnection,
    concurrency: 5,
    limiter: {
      max: 5,
      duration: 1_000,
    },
  });

  smsWorker.on("completed", (job, result) => {
    console.log(`[SMS] ✅ Job ${job.id} completed`, result);
  });

  smsWorker.on("failed", (job, error) => {
    console.error(`[SMS] ❌ Job ${job?.id} failed:`, error.message);
  });

  smsWorker.on("error", (error) => {
    console.error("[SMS] Worker error:", error);
  });

  return smsWorker;
}
