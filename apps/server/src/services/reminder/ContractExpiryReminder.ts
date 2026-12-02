import { smsQueue } from "../../infrastructure/sms/sms.queue.js";
import ReminderTemplateSettingModel from "../../modules/ReminderTemplateSetting/reminder-template-setting.model.js";
import type { SmsTemplateDocument } from "../../modules/sms-templates/sms-template.types.js";
import type { UserDocument } from "../../models/user.model.js";
import { ContractModel } from "../../models/contract.model.js";

const REMINDER_TYPE = "contract_expiry" as const;
const WARNING_DAYS = 2;

function getTehranDateParts(date: Date) {
  const dateKey = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);

  const [year, month, day] = dateKey.split("-").map(Number);
  return { dateKey, year, month, day };
}

function getTehranDayRange(input: Date) {
  // بازه‌ی یک روز کامل به وقت تهران (برای query روی endDate)
  const dateKey = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(input);

  // نیمه‌شب تهران = 20:30 روز قبل UTC (تهران +3:30)
  const start = new Date(`${dateKey}T00:00:00.000+03:30`);
  const end = new Date(`${dateKey}T23:59:59.999+03:30`);

  return { start, end, dateKey };
}

class ContractExpiryReminder {
  async run(input: Date) {
    // 1. محاسبه روز هدف (۲ روز بعد) به وقت تهران
    const targetDate = new Date(input);
    targetDate.setDate(targetDate.getDate() + WARNING_DAYS);

    const {
      start: targetStart,
      end: targetEnd,
      dateKey,
    } = getTehranDayRange(targetDate);

    const contracts = await ContractModel.find({
      status: "active",
      endDate: { $gte: targetStart, $lte: targetEnd },
    })
      .populate<{ user: UserDocument }>("user", "firstName lastName isActive")
      .select("_id user endDate")
      .lean();

    if (!contracts.length) {
      console.log(`[ContractExpiry] No contracts expiring on ${dateKey}`);
      return { queued: 0, reason: "no-contracts" };
    }

    // فیلتر کاربران فعال
    const validContracts = contracts.filter((c) => c.user?.isActive);

    if (!validContracts.length) {
      console.log(`[ContractExpiry] No active users for ${dateKey}`);
      return { queued: 0, reason: "no-active-users" };
    }

    // 3. تنظیمات + قالب
    const reminderSetting = await ReminderTemplateSettingModel.findOne({
      reminderType: REMINDER_TYPE,
      isActive: true,
    }).populate<{ smsTemplate: SmsTemplateDocument }>(
      "smsTemplate",
      "content _id isActive",
    );

    const smsTemplate = reminderSetting?.smsTemplate;

    if (!smsTemplate || !smsTemplate.isActive) {
      console.log(
        `[ContractExpiry] Template not configured/inactive (${dateKey})`,
      );
      return { queued: 0, reason: "no-template" };
    }

    if (!smsTemplate.content) {
      const err = new Error("Contract expiry SMS template content is empty");
      err.code = "INVALID_TEMPLATE";
      throw err;
    }

    const templateSnapshot = {
      templateId: smsTemplate._id.toString(),
      content: smsTemplate.content,
    };

    // 4. ساخت jobs
    const jobs = validContracts.map((contract) => {
      const userId = contract.user._id.toString();
      const deduplicationKey = `contract-expiry-sms-${dateKey}-${userId}`;

      return {
        name: "send-sms",
        data: {
          source: "reminder" as const,
          reminderType: REMINDER_TYPE,
          recipientId: userId,
          templateSnapshot,
          deduplicationKey,
          localId: deduplicationKey,
        },
        opts: { jobId: deduplicationKey },
      };
    });

    // 5. enqueue
    await smsQueue.addBulk(jobs);

    console.log(
      `[ContractExpiry] Queued ${jobs.length} SMS jobs for ${dateKey}`,
    );

    return { queued: jobs.length };
  }
}

export default new ContractExpiryReminder();
