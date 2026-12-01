import { Worker, type Job } from "bullmq";
import type { SmsJobData } from "./sms.types.js";
import SmsCampaignModel from "../../modules/sms-campaigns/sms-campaign.model.js";
import { renderSmsTemplate } from "./sms.utils.js";
import { redisQueueConnection } from "../queues/redis-queue.connection.js";
import { SMS_QUEUE_NAME } from "./sms.queue.js";
import { SmsProvider, smsTemplateService } from "../../container/index.js";

async function processSmsJob(job: Job<SmsJobData>) {
  const { recipientId, localId } = job.data;

  // 1. دریافت متغیرهای کاربر
  const variables = await smsTemplateService.getUserVariables(recipientId);

  // 2. تعیین محتوای تمپلت
  let templateContent: string;

  if (job.data.source === "campaign") {
    const campaign = await SmsCampaignModel.findById(job.data.campaignId);

    if (!campaign) {
      throw new Error(`SMS campaign ${job.data.campaignId} not found`);
    }

    templateContent = campaign.templateSnapshot.content;
  } else {
    templateContent = job.data.templateSnapshot.content;
  }

  // 3. رندر تمپلت
  const message = renderSmsTemplate(templateContent, variables);

  // 4. ارسال پیامک

  await SmsProvider.sendSms(variables.phoneNumber, message, localId);

  return {
    recipientId,
    localId,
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
