import { Worker, type Job } from "bullmq";
import type { SmsJobData } from "./sms.types.js";
import SmsCampaignModel from "../../modules/sms-campaigns/sms-campaign.model.js";
import UserModel from "../../models/user.model.js";
import { renderSmsTemplate } from "./sms.utils.js";
import { redisQueueConnection } from "../queues/redis-queue.connection.js";
import { SMS_QUEUE_NAME } from "./sms.queue.js";
import { SmsProvider } from "../../container/index.js";

async function processSmsJob(job: Job<SmsJobData>) {
  const { campaignId, recipientId, localId } = job.data;

  // 1. دریافت کمپین
  const campaign = await SmsCampaignModel.findById(campaignId);

  if (!campaign) {
    throw new Error(`SMS campaign ${campaignId} not found`);
  }

  // 2. دریافت کاربر
  const user = await UserModel.findById(recipientId).populate("contract");

  if (!user) {
    throw new Error(`Recipient ${recipientId} not found`);
  }

  if (!user.isActive) {
    throw new Error(`Recipient ${recipientId} is inactive`);
  }

  if (!user.phoneNumber) {
    throw new Error(`Recipient ${recipientId} has no phone number`);
  }

  // 3. استخراج اطلاعات قرارداد
  const contract = user.contract;

  // 4. ساخت متغیرهای قالب
  const variables: Record<string, string> = {
    firstName: user.firstName ?? "",
    lastName: user.lastName ?? "",
    fullName: `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim(),
    phoneNumber: user.phoneNumber ?? "",
    birthDate: user.birthDate
      ? new Date(user.birthDate).toLocaleDateString("fa-IR")
      : "",
    contractStartDate: contract?.startDate
      ? new Date(contract.startDate).toLocaleDateString("fa-IR")
      : "",
    contractEndDate: contract?.endDate
      ? new Date(contract.endDate).toLocaleDateString("fa-IR")
      : "",
  };

  // 5. جایگزینی متغیرهای قالب Snapshot
  const message = renderSmsTemplate(
    campaign.templateSnapshot.content,
    variables,
  );

  // 6. ارسال پیامک
  await SmsProvider.sendSms(user.phoneNumber, message, localId);

  // فعلاً نتیجه در خروجی Job قرار می‌گیرد.
  // در مرحله بعد این نتیجه را در SmsCampaignRecipient ذخیره می‌کنیم.
  return {
    campaignId,
    recipientId,
    localId,
    // messageId: result.messageid,
    // providerStatus: result.status,
    // providerStatusText: result.statustext,
    // receptor: result.receptor,
    // sender: result.sender,
    // cost: result.cost,
    // providerDate: result.date,
  };
}

export function createSmsWorker() {
  const smsWorker = new Worker<SmsJobData>(SMS_QUEUE_NAME, processSmsJob, {
    connection: redisQueueConnection,

    // تعداد پردازش‌های هم‌زمان
    concurrency: 5,

    // محدودیت اولیه ارسال
    limiter: {
      max: 5,
      duration: 1000,
    },
  });

  smsWorker.on("completed", (job, result) => {
    console.log(`SMS job ${job.id} completed`);
  });

  smsWorker.on("failed", (job, error) => {
    console.error(`SMS job ${job?.id} failed:`, error.message);
  });

  smsWorker.on("error", (error) => {
    console.error("SMS Worker error:", error);
  });

  return smsWorker;
}
