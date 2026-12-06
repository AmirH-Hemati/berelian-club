import mongoose from "mongoose";

import { SmsRecipientLogModel } from "../../models/sms-recipient-log.model.js";
import SmsOutboxModel from "../../models/sms-outbox.model.js";

import { ContractModel } from "../../models/contract.model.js";

import type { UserDocument } from "../../models/user.model.js";

import ReminderTemplateSettingModel from "../../modules/ReminderTemplateSetting/reminder-template-setting.model.js";

import type { SmsTemplateDocument } from "../../modules/sms-templates/sms-template.types.js";
import type { SmsJobData } from "../../infrastructure/sms/sms.types.js";

const REMINDER_TYPE = "contract_expiry" as const;
const WARNING_DAYS = 2;

function getTehranDateKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function getTargetTehranDate(input: Date, days: number): string {
  const dateKey = getTehranDateKey(input);

  const [year, month, day] = dateKey.split("-").map(Number);

  if (!year || !month || !day) {
    throw new Error(`Invalid Tehran date: ${dateKey}`);
  }

  // محاسبه روز تقویمی بدون وابستگی به timezone سرور
  const targetDate = new Date(Date.UTC(year, month - 1, day + days));

  const targetYear = targetDate.getUTCFullYear();

  const targetMonth = String(targetDate.getUTCMonth() + 1).padStart(2, "0");

  const targetDay = String(targetDate.getUTCDate()).padStart(2, "0");

  return `${targetYear}-${targetMonth}-${targetDay}`;
}

class ContractExpiryReminder {
  async run(input: Date) {
    // 1. محاسبه تاریخ انقضا، دو روز بعد به وقت تهران
    const targetDateKey = getTargetTehranDate(input, WARNING_DAYS);

    // 2. پیدا کردن قراردادهای فعال
    // تاریخ‌ها String هستند، پس با String مقایسه می‌شوند.
    const contracts = await ContractModel.find({
      endDate: targetDateKey,
    })
      .populate<{
        user: UserDocument;
      }>("user", "firstName lastName isActive phoneNumber")
      .select("_id user endDate")
      .lean();

    if (!contracts.length) {
      console.log(`[ContractExpiry] No contracts expiring on ${targetDateKey}`);

      return {
        queued: 0,
        reason: "no-contracts",
      };
    }

    // 3. فیلتر کاربران فعال و دارای شماره موبایل
    const validContracts = contracts.filter(
      (contract) =>
        contract.user?.isActive &&
        typeof contract.user.phoneNumber === "string" &&
        contract.user.phoneNumber.trim().length > 0,
    );

    if (!validContracts.length) {
      console.log(`[ContractExpiry] No valid users for ${targetDateKey}`);

      return {
        queued: 0,
        reason: "no-valid-users",
      };
    }

    // 4. جلوگیری از ارسال چند پیامک برای یک کاربر
    const uniqueContracts = Array.from(
      new Map(
        validContracts.map((contract) => [
          contract.user._id.toString(),
          contract,
        ]),
      ).values(),
    );

    // 5. دریافت تنظیمات قالب پیامک
    const reminderSetting = await ReminderTemplateSettingModel.findOne({
      reminderType: REMINDER_TYPE,
      isActive: true,
    }).populate<{
      smsTemplate: SmsTemplateDocument;
    }>("smsTemplate", "content _id isActive");

    const smsTemplate = reminderSetting?.smsTemplate;

    if (!smsTemplate || !smsTemplate.isActive) {
      console.log(
        `[ContractExpiry] Template not configured/inactive (${targetDateKey})`,
      );

      return {
        queued: 0,
        reason: "no-template",
      };
    }

    if (!smsTemplate.content) {
      throw new Error("Contract expiry SMS template content is empty");
    }

    const templateSnapshot = {
      templateId: smsTemplate._id.toString(),
      content: smsTemplate.content,
    };

    // 6. ساخت اطلاعات گیرندگان و Outbox
    const recipients = uniqueContracts.map((contract) => {
      const recipientId = new mongoose.Types.ObjectId(
        contract.user._id.toString(),
      );

      const localId = `contract-expiry-sms-${targetDateKey}-${recipientId.toString()}`;

      const jobData: SmsJobData = {
        source: "reminder",
        reminderType: REMINDER_TYPE,
        recipientId: recipientId.toString(),
        templateSnapshot,
        deduplicationKey: localId,
        localId,
      };

      return {
        log: {
          source: "reminder" as const,
          reminderType: REMINDER_TYPE,
          userId: recipientId,
          phoneNumber: contract.user.phoneNumber,
          message: "",
          localId,
          status: "queued" as const,
        },

        outbox: {
          eventType: "sms.send" as const,
          source: "reminder" as const,
          recipientId,
          localId,
          payload: jobData,
          status: "pending" as const,
          attempts: 0,
          nextAttemptAt: new Date(),
        },
      };
    });

    // 7. ثبت اتمیک Log و Outbox
    const session = await mongoose.startSession();

    try {
      await session.withTransaction(
        async () => {
          await SmsRecipientLogModel.insertMany(
            recipients.map((item) => item.log),
            {
              session,
              ordered: true,
            },
          );

          await SmsOutboxModel.insertMany(
            recipients.map((item) => item.outbox),
            {
              session,
              ordered: true,
            },
          );
        },
        {
          readPreference: "primary",
          readConcern: {
            level: "snapshot",
          },
          writeConcern: {
            w: "majority",
          },
        },
      );
    } finally {
      await session.endSession();
    }

    console.log(
      `[ContractExpiry] Created ${recipients.length} Outbox events for ${targetDateKey} (template ${templateSnapshot.templateId})`,
    );

    return {
      queued: recipients.length,
      dateKey: targetDateKey,
      templateId: templateSnapshot.templateId,
    };
  }
}

export default new ContractExpiryReminder();
