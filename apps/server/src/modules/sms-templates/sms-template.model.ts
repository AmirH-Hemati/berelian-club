import mongoose from "mongoose";
import type { SmsTemplateDocument } from "./sms-template.types.js";

const smsTemplateSchema = new mongoose.Schema<SmsTemplateDocument>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },

    variables: {
      type: [String],
      default: [],
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    isDeleted: {
      type: Boolean,
      default: false,
      select: false,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

smsTemplateSchema.index(
  { name: 1 },
  {
    unique: true,
    partialFilterExpression: { isDeleted: false },
  },
);

const SmsTemplateModel = mongoose.model<SmsTemplateDocument>(
  "SmsTemplate",
  smsTemplateSchema,
);

export default SmsTemplateModel;
