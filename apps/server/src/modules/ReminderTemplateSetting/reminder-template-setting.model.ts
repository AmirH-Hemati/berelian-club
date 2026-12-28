import mongoose, { Schema, Types } from "mongoose";

import { REMINDER_TYPES } from "./reminder-template-setting.types.js";

import type {
  ReminderType,
  ExtraRecipient,
} from "./reminder-template-setting.types.js";

import type { SmsTemplateDocument } from "../sms-templates/sms-template.types.js";

export interface ReminderTemplateSettingDocument extends mongoose.Document {
  reminderType: ReminderType;

  smsTemplate: Types.ObjectId | SmsTemplateDocument;

  isActive: boolean;

  extraRecipients: ExtraRecipient[];

  extraRecipientsTemplate: Types.ObjectId | SmsTemplateDocument | null;

  createdAt: Date;
  updatedAt: Date;
}

const extraRecipientSchema = new Schema<ExtraRecipient>(
  {
    id: {
      type: String,
      required: true,
      trim: true,
    },

    name: {
      type: String,
      default: "",
      trim: true,
    },

    phoneNumber: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    _id: false,
  },
);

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

      extraRecipients: {
        type: [extraRecipientSchema],
        default: [],
      },

      extraRecipientsTemplate: {
        type: Schema.Types.ObjectId,
        ref: "SmsTemplate",
        default: null,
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
