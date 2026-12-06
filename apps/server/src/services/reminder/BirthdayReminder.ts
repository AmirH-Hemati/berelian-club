import mongoose from "mongoose";

import { SmsRecipientLogModel } from "../../models/sms-recipient-log.model.js";
import SmsOutboxModel from "../../models/sms-outbox.model.js";

import UserModel from "../../models/user.model.js";

import ReminderTemplateSettingModel from "../../modules/ReminderTemplateSetting/reminder-template-setting.model.js";

import type { SmsTemplateDocument } from "../../modules/sms-templates/sms-template.types.js";
import type { SmsJobData } from "../../infrastructure/sms/sms.types.js";

function getTehranDateParts(date: Date) {
  const dateKey = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);

  const [year, month, day] = dateKey.split("-").map(Number);

  return {
    dateKey,
    year,
    month,
    day,
  };
}

function isLeapYear(year: number) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

class BirthdayReminder {
  async run(input: Date) {
    const { dateKey, year, month, day } = getTehranDateParts(input);

    const isLastDayOfFebNonLeap =
      month === 2 && day === 28 && !isLeapYear(year as number);

    const birthdayQuery = isLastDayOfFebNonLeap
      ? {
          $or: [
            { birthMonth: 2, birthDay: 28 },
            { birthMonth: 2, birthDay: 29 },
          ],
          isActive: true,
        }
      : {
          birthMonth: month,
          birthDay: day,
          isActive: true,
        };

    const users = await UserModel.find(birthdayQuery)
      .select("_id phoneNumber")
      .lean();

    if (!users.length) {
      console.log(`[Birthday] No users found for ${dateKey}`);

      return {
        queued: 0,
        reason: "no-users",
      };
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

      return {
        queued: 0,
        reason: "no-template",
      };
    }

    if (!smsTemplate.content) {
      const error = new Error("Birthday SMS template content is empty");

      throw error;
    }

    const templateSnapshot = {
      templateId: smsTemplate._id.toString(),
      content: smsTemplate.content,
    };

    const recipients = users
      .filter(
        (user) =>
          typeof user.phoneNumber === "string" &&
          user.phoneNumber.trim().length > 0,
      )
      .map((user) => {
        const recipientId = new mongoose.Types.ObjectId(user._id.toString());

        const localId = `birthday-sms-${dateKey}-${recipientId.toString()}`;

        const jobData: SmsJobData = {
          source: "reminder",
          reminderType: "birthday",
          recipientId: recipientId.toString(),
          templateSnapshot,
          deduplicationKey: localId,
          localId,
        };

        return {
          recipientId,
          localId,
          jobData,
          log: {
            source: "reminder" as const,
            reminderType: "birthday" as const,
            userId: recipientId,
            phoneNumber: user.phoneNumber,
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

    if (!recipients.length) {
      console.log(`[Birthday] No valid phone numbers for ${dateKey}`);

      return {
        queued: 0,
        reason: "no-valid-phone-numbers",
      };
    }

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
      `[Birthday] Created ${recipients.length} Outbox events for ${dateKey} (template ${templateSnapshot.templateId})`,
    );

    return {
      queued: recipients.length,
      dateKey,
      templateId: templateSnapshot.templateId,
    };
  }
}

export default new BirthdayReminder();
