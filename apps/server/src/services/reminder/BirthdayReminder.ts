import { redisQueueConnection } from "../../infrastructure/queues/redis-queue.connection.js";
import { smsQueue } from "../../infrastructure/sms/sms.queue.js";
import UserModel from "../../models/user.model.js";
import ReminderTemplateSettingModel from "../../modules/ReminderTemplateSetting/reminder-template-setting.model.js";
import type { SmsTemplateDocument } from "../../modules/sms-templates/sms-template.types.js";

// infrastructure/sms/clear-sms-queue.ts
import { Queue } from "bullmq";

export async function clearSmsQueueOnDev() {
  if (process.env.NODE_ENV === "production") return;

  const smsQueue = new Queue("sms", { connection: redisQueueConnection });

  try {
    const schedulers = await smsQueue.getJobSchedulers();
    for (const s of schedulers) await smsQueue.removeJobScheduler(s.key);

    await smsQueue.obliterate({ force: true });
    console.log("🧹 smsQueue cleared (dev mode)");
  } finally {
    await smsQueue.close();
  }
}

function getTehranDateParts(date) {
  const dateKey = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);

  const [year, month, day] = dateKey.split("-").map(Number);
  return { dateKey, year, month, day };
}

function isLeapYear(y) {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

class BirthdayReminder {
  async run(input) {
    const { dateKey, year, month, day } = getTehranDateParts(input);

    const isLastDayOfFebNonLeap =
      month === 2 && day === 28 && !isLeapYear(year);

    const birthdayQuery = isLastDayOfFebNonLeap
      ? {
          $or: [
            { birthMonth: 2, birthDay: 28 },
            { birthMonth: 2, birthDay: 29 },
          ],
          isActive: true,
        }
      : { birthMonth: month, birthDay: day, isActive: true };

    const users = await UserModel.find(birthdayQuery).select("_id").lean();

    if (!users.length) {
      console.log(`[Birthday] No users found for ${dateKey}`);
      return { queued: 0, reason: "no-users" };
    }

    const reminderSetting = await ReminderTemplateSettingModel.findOne({
      reminderType: "birthday",
      isActive: true,
    }).populate<{ smsTemplate: SmsTemplateDocument }>(
      "smsTemplate",
      "content _id isActive",
    );

    const smsTemplate = reminderSetting?.smsTemplate;

    if (!smsTemplate || !smsTemplate.isActive) {
      console.log(`[Birthday] Template not configured/inactive (${dateKey})`);
      return { queued: 0, reason: "no-template" };
    }

    if (!smsTemplate.content) {
      const err = new Error("Birthday SMS template content is empty");
      err.code = "INVALID_TEMPLATE";
      throw err;
    }

    const templateSnapshot = {
      templateId: smsTemplate._id.toString(),
      content: smsTemplate.content,
    };

    const jobs = users.map((user) => {
      const userId = user._id.toString();
      const deduplicationKey = `birthday-sms-${dateKey}-${userId}`;

      return {
        name: "send-sms",
        data: {
          source: "reminder" as const,
          reminderType: "birthday" as const,
          recipientId: userId,
          templateSnapshot,
          deduplicationKey,
          localId: deduplicationKey,
        },
        opts: { jobId: deduplicationKey },
      };
    });
    await smsQueue.addBulk(jobs);

    console.log(
      `[Birthday] Queued ${jobs.length} SMS jobs for ${dateKey} (template ${templateSnapshot.templateId})`,
    );

    return { queued: jobs.length };
  }
}

export default new BirthdayReminder();
