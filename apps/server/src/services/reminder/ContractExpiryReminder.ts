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
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const getPart = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value;

  return `${getPart("year")}-${getPart("month")}-${getPart("day")}`;
}

function getTargetTehranDate(input: Date, days: number): string {
  const dateKey = getTehranDateKey(input);

  const [year, month, day] = dateKey.split("-").map(Number);

  if (!year || !month || !day) {
    throw new Error(`Invalid Tehran date: ${dateKey}`);
  }

  const targetDate = new Date(Date.UTC(year, month - 1, day + days));

  const targetYear = targetDate.getUTCFullYear();

  const targetMonth = String(targetDate.getUTCMonth() + 1).padStart(2, "0");

  const targetDay = String(targetDate.getUTCDate()).padStart(2, "0");

  return `${targetYear}-${targetMonth}-${targetDay}`;
}

type QueuedSms = {
  log: {
    source: "reminder";
    reminderType: typeof REMINDER_TYPE;
    userId: mongoose.Types.ObjectId;
    phoneNumber: string;
    message: string;
    localId: string;
    status: "queued";
  };

  outbox: {
    eventType: "sms.send";
    source: "reminder";
    recipientId: mongoose.Types.ObjectId;
    localId: string;
    payload: SmsJobData;
    status: "pending";
    attempts: number;
    nextAttemptAt: Date;
  };
};

class ContractExpiryReminder {
  async run(input: Date) {
    // 1. محاسبه تاریخ انقضای قراردادها
    const targetDateKey = getTargetTehranDate(input, WARNING_DAYS);

    // 2. پیدا کردن قراردادها
    const contracts = await ContractModel.find({
      endDate: targetDateKey,
    })
      .populate<{
        user: UserDocument | null;
      }>("user", "firstName lastName isActive phoneNumber")
      .select("_id user endDate")
      .lean();

    console.log(contracts);

    if (!contracts.length) {
      console.log(`[ContractExpiry] No contracts expiring on ${targetDateKey}`);

      return {
        queued: 0,
        reason: "no-contracts",
      };
    }

    // 3. دریافت تنظیمات ریماندر
    const reminderSetting = await ReminderTemplateSettingModel.findOne({
      reminderType: REMINDER_TYPE,
      isActive: true,
    })
      .populate<{
        smsTemplate: SmsTemplateDocument | null;
      }>("smsTemplate", "content _id isActive")
      .populate<{
        extraRecipientsTemplate: SmsTemplateDocument | null;
      }>("extraRecipientsTemplate", "content _id isActive");

    if (!reminderSetting) {
      return {
        queued: 0,
        reason: "no-setting",
      };
    }

    const smsTemplate = reminderSetting.smsTemplate;

    const extraRecipientsTemplate = reminderSetting.extraRecipientsTemplate;

    const extraRecipients = reminderSetting.extraRecipients ?? [];

    // 4. فیلتر قراردادهای دارای صاحب معتبر
    const validContracts = contracts.filter((contract) => contract.user?._id);

    if (!validContracts.length) {
      return {
        queued: 0,
        reason: "no-valid-contracts",
      };
    }

    // 5. جلوگیری از ارسال چند پیامک اصلی
    // برای یک کاربر با چند قرارداد
    const uniqueContracts = Array.from(
      new Map(
        validContracts
          .filter(
            (contract) =>
              contract.user?.isActive &&
              typeof contract.user.phoneNumber === "string" &&
              contract.user.phoneNumber.trim().length > 0,
          )
          .map((contract) => [contract.user!._id.toString(), contract]),
      ).values(),
    );

    const recipients: QueuedSms[] = [];

    let mainQueued = 0;
    let extraQueued = 0;

    // 6. پیامک کاربران اصلی قرارداد
    if (smsTemplate?.isActive && smsTemplate.content?.trim()) {
      const templateSnapshot = {
        templateId: smsTemplate._id.toString(),
        content: smsTemplate.content,
      };

      for (const contract of uniqueContracts) {
        const user = contract.user!;

        const recipientId = new mongoose.Types.ObjectId(user._id.toString());

        const localId = `contract-expiry-sms-${targetDateKey}-${recipientId}`;

        const jobData: SmsJobData = {
          source: "reminder",
          reminderType: REMINDER_TYPE,

          recipientId: recipientId.toString(),

          templateSnapshot,

          deduplicationKey: localId,
          localId,
        };

        recipients.push({
          log: {
            source: "reminder",
            reminderType: REMINDER_TYPE,
            userId: recipientId,
            phoneNumber: user.phoneNumber.trim(),
            message: "",
            localId,
            status: "queued",
          },

          outbox: {
            eventType: "sms.send",
            source: "reminder",
            recipientId,
            localId,
            payload: jobData,
            status: "pending",
            attempts: 0,
            nextAttemptAt: new Date(),
          },
        });

        mainQueued++;
      }
    }

    // 7. پیامک گیرندگان اضافی
    // برای هر قرارداد، یک پیامک مستقل
    // به هر گیرنده اضافی ارسال می‌شود.
    if (
      extraRecipients.length > 0 &&
      extraRecipientsTemplate?.isActive &&
      extraRecipientsTemplate.content?.trim()
    ) {
      const templateSnapshot = {
        templateId: extraRecipientsTemplate._id.toString(),

        content: extraRecipientsTemplate.content,
      };

      for (const contract of validContracts) {
        const user = contract.user!;

        // صاحب قرارداد؛ منبع متغیرهای قالب
        const recipientId = new mongoose.Types.ObjectId(user._id.toString());

        const contractId = contract._id.toString();

        for (const extraRecipient of extraRecipients) {
          const phoneNumber = extraRecipient.phoneNumber?.trim();

          if (!phoneNumber) {
            continue;
          }

          const extraRecipientId = extraRecipient.id?.toString();

          if (!extraRecipientId) {
            continue;
          }

          // شناسه مستقل برای هر قرارداد و هر گیرنده
          const localId =
            `contract-expiry-extra-${targetDateKey}` +
            `-${contractId}-${extraRecipientId}`;

          const jobData: SmsJobData = {
            source: "reminder",
            reminderType: REMINDER_TYPE,

            // شناسه صاحب قرارداد
            // برای استخراج متغیرهای قالب
            recipientId: recipientId.toString(),

            templateSnapshot,

            // مقصد واقعی پیامک
            extraRecipient: {
              phoneNumber,
              recipientName: extraRecipient.name,
            },

            deduplicationKey: localId,
            localId,
          };

          recipients.push({
            log: {
              source: "reminder",
              reminderType: REMINDER_TYPE,

              // صاحب اطلاعات مرجع
              userId: recipientId,

              // شماره واقعی مقصد
              phoneNumber,

              message: "",
              localId,
              status: "queued",
            },

            outbox: {
              eventType: "sms.send",
              source: "reminder",

              // شناسه صاحب قرارداد
              recipientId,

              localId,
              payload: jobData,
              status: "pending",
              attempts: 0,
              nextAttemptAt: new Date(),
            },
          });

          extraQueued++;
        }
      }
    }

    // 8. بررسی وجود پیامک
    if (!recipients.length) {
      return {
        queued: 0,
        reason: "no-valid-recipients-or-templates",
      };
    }

    // 9. ثبت اتمیک Log و Outbox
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
      `[ContractExpiry] Queued ${recipients.length} SMS events ` +
        `for ${targetDateKey} ` +
        `(main: ${mainQueued}, extra: ${extraQueued})`,
    );

    return {
      queued: recipients.length,
      mainQueued,
      extraQueued,
      dateKey: targetDateKey,

      templateId: smsTemplate?._id.toString() ?? null,

      extraRecipientsTemplateId:
        extraRecipientsTemplate?._id.toString() ?? null,
    };
  }
}

export default new ContractExpiryReminder();
