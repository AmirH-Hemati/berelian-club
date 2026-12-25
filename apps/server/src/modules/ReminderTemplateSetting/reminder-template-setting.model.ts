import mongoose, { Schema, Types } from "mongoose";

import { REMINDER_TYPES } from "./reminder-template-setting.types.js";

import type { ReminderType } from "./reminder-template-setting.types.js";
import type { SmsTemplateDocument } from "../sms-templates/sms-template.types.js";

export interface ReminderTemplateSettingDocument extends mongoose.Document {
  reminderType: ReminderType;
  smsTemplate: Types.ObjectId | SmsTemplateDocument;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const reminderTemplateSettingSchema =
  new Schema<ReminderTemplateSettingDocument>(
    {
      reminderType: {
        type: String,
        enum: [...REMINDER_TYPES],
        required: true,
        unique: true,
      },

      smsTemplate: {
        type: Schema.Types.ObjectId,
        ref: "SmsTemplate",
        required: true,
      },

      isActive: {
        type: Boolean,
        default: true,
      },
    },
    {
      timestamps: true,
    },
  );

const ReminderTemplateSettingModel =
  mongoose.model<ReminderTemplateSettingDocument>(
    "ReminderTemplateSetting",
    reminderTemplateSettingSchema,
  );

export default ReminderTemplateSettingModel;
