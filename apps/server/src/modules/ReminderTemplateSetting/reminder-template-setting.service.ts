import { Types } from "mongoose";

import type {
  ReminderType,
  UpdateReminderTemplateSettingInput,
} from "./reminder-template-setting.types.js";
import ReminderTemplateSettingModel from "./reminder-template-setting.model.js";
import SmsTemplateModel from "../sms-templates/sms-template.model.js";

class ReminderTemplateSettingService {
  async getAll() {
    return ReminderTemplateSettingModel.find()
      .populate("smsTemplate")
      .sort({ reminderType: 1 })
      .lean();
  }

  async getByType(reminderType: ReminderType) {
    return ReminderTemplateSettingModel.findOne({
      reminderType,
    })
      .populate("smsTemplate")
      .lean();
  }

  async update(
    reminderType: ReminderType,
    data: UpdateReminderTemplateSettingInput,
  ) {
    if (!Types.ObjectId.isValid(data.smsTemplateId)) {
      throw new Error("Invalid SMS template ID");
    }

    const template = await SmsTemplateModel.findById(data.smsTemplateId);

    if (!template) {
      throw new Error("SMS template not found");
    }

    const setting = await ReminderTemplateSettingModel.findOneAndUpdate(
      { reminderType },
      {
        smsTemplate: data.smsTemplateId,
        ...(data.isActive !== undefined && {
          isActive: data.isActive,
        }),
      },
      {
        returnDocument: "after",
        upsert: true,
        runValidators: true,
      },
    ).populate("smsTemplate");

    return setting;
  }

  async setActive(reminderType: ReminderType, isActive: boolean) {
    return ReminderTemplateSettingModel.findOneAndUpdate(
      { reminderType },
      { isActive },
      {
        returnDocument: "after",
        runValidators: true,
      },
    ).populate("smsTemplate");
  }

  async delete(reminderType: ReminderType) {
    return ReminderTemplateSettingModel.findOneAndDelete({
      reminderType,
    });
  }
}

export default new ReminderTemplateSettingService();
