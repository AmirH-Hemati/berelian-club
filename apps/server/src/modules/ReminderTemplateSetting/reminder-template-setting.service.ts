import { Types } from "mongoose";

import type { ClientSession } from "mongoose";

import type {
  ReminderType,
  UpdateReminderTemplateSettingInput,
} from "./reminder-template-setting.types.js";

import type { SmsTemplateDocument } from "../sms-templates/sms-template.types.js";

import ReminderTemplateSettingModel from "./reminder-template-setting.model.js";

import SmsTemplateModel from "../sms-templates/sms-template.model.js";

class ReminderTemplateSettingService {
  async getAll() {
    return ReminderTemplateSettingModel.find()
      .populate("smsTemplate")
      .populate("extraRecipientsTemplate")
      .sort({ reminderType: 1 })
      .lean();
  }

  async getByType(reminderType: ReminderType) {
    return ReminderTemplateSettingModel.findOne({
      reminderType,
    })
      .populate("smsTemplate")
      .populate("extraRecipientsTemplate")
      .lean();
  }

  async getActiveTemplate(reminderType: ReminderType, session?: ClientSession) {
    const setting = await ReminderTemplateSettingModel.findOne({
      reminderType,
      isActive: true,
    })
      .session(session ?? null)
      .populate<{
        smsTemplate: SmsTemplateDocument | null;
      }>("smsTemplate", "content _id isActive");

    if (!setting?.smsTemplate) {
      return null;
    }

    if (!setting.smsTemplate.isActive) {
      return null;
    }

    return setting.smsTemplate;
  }

  async update(
    reminderType: ReminderType,
    data: UpdateReminderTemplateSettingInput,
  ) {
    // Validate main SMS template
    if (!Types.ObjectId.isValid(data.smsTemplateId)) {
      throw new Error("Invalid SMS template ID");
    }

    const template = await SmsTemplateModel.findById(data.smsTemplateId);

    if (!template) {
      throw new Error("SMS template not found");
    }

    // Validate isActive
    if (data.isActive !== undefined && typeof data.isActive !== "boolean") {
      throw new Error("Invalid isActive value");
    }

    const updateData: Record<string, unknown> = {
      smsTemplate: data.smsTemplateId,
    };

    if (data.isActive !== undefined) {
      updateData.isActive = data.isActive;
    }

    // Validate and normalize extra recipients
    if (data.extraRecipients !== undefined) {
      if (!Array.isArray(data.extraRecipients)) {
        throw new Error("Invalid extra recipients");
      }

      updateData.extraRecipients = data.extraRecipients
        .map((recipient) => {
          if (!recipient || typeof recipient.phoneNumber !== "string") {
            throw new Error("Invalid extra recipient");
          }

          if (typeof recipient.id !== "string" || !recipient.id.trim()) {
            throw new Error("Invalid extra recipient ID");
          }

          return {
            id: recipient.id.trim(),

            name:
              typeof recipient.name === "string" ? recipient.name.trim() : "",

            phoneNumber: recipient.phoneNumber.trim(),
          };
        })
        .filter((recipient) => recipient.phoneNumber.length > 0);
    }

    // Validate extra recipients template
    if (data.extraRecipientsTemplateId !== undefined) {
      if (data.extraRecipientsTemplateId === null) {
        updateData.extraRecipientsTemplate = null;
      } else {
        if (
          typeof data.extraRecipientsTemplateId !== "string" ||
          !Types.ObjectId.isValid(data.extraRecipientsTemplateId)
        ) {
          throw new Error("Invalid extra recipients template ID");
        }

        const extraTemplate = await SmsTemplateModel.findById(
          data.extraRecipientsTemplateId,
        );

        if (!extraTemplate) {
          throw new Error("Extra recipients SMS template not found");
        }

        updateData.extraRecipientsTemplate = data.extraRecipientsTemplateId;
      }
    }

    const setting = await ReminderTemplateSettingModel.findOneAndUpdate(
      { reminderType },
      {
        $set: updateData,
      },
      {
        returnDocument: "after",
        upsert: true,
        runValidators: true,
      },
    )
      .populate("smsTemplate")
      .populate("extraRecipientsTemplate");

    return setting;
  }

  async setActive(reminderType: ReminderType, isActive: boolean) {
    if (typeof isActive !== "boolean") {
      throw new Error("Invalid isActive value");
    }

    return ReminderTemplateSettingModel.findOneAndUpdate(
      { reminderType },
      {
        $set: { isActive },
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    )
      .populate("smsTemplate")
      .populate("extraRecipientsTemplate");
  }

  async delete(reminderType: ReminderType) {
    return ReminderTemplateSettingModel.findOneAndDelete({
      reminderType,
    });
  }
}

export default new ReminderTemplateSettingService();
