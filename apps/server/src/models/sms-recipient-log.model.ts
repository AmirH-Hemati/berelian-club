import mongoose from "mongoose";
import type { SMS_REMINDER_TYPES } from "../infrastructure/sms/sms.types.js";

export type SmsRecipientStatus =
  "queued" | "processing" | "sent" | "failed" | "delivered";
export type SmsSource = "reminder" | "campaign";

export interface SmsRecipientLogDocument extends mongoose.Document {
  source: SmsSource;
  reminderType?: SMS_REMINDER_TYPES;
  campaignId?: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  phoneNumber: string;
  message: string;
  status: SmsRecipientStatus;
  localId: string;
  providerMessageId?: string;
  providerStatus?: number;
  providerStatusMessage?: string;
  errorMessage?: string;
  processingAt?: Date;
  processingToken?: string;
  sentAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const smsRecipientLogSchema = new mongoose.Schema<SmsRecipientLogDocument>(
  {
    source: {
      type: String,
      enum: ["reminder", "campaign"],
      required: true,
    },
    reminderType: {
      type: String,
      enum: [
        "birthday",
        "contract_start",
        "contract_expiry",
        "request_approved",
        "contract_approved",
        "new_file_uploaded",
        "contract_manual",
      ],
    },
    campaignId: { type: mongoose.Schema.Types.ObjectId, ref: "SmsCampaign" },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    phoneNumber: { type: String, required: true },
    message: { type: String, default: "" },
    status: {
      type: String,
      enum: ["queued", "processing", "sent", "failed", "delivered"],
      default: "queued",
      index: true,
    },
    localId: { type: String, required: true, unique: true },
    providerMessageId: { type: String },
    providerStatus: { type: Number },
    providerStatusMessage: {
      type: String,
    },
    processingAt: {
      type: Date,
    },
    processingToken: {
      type: String,
    },
    errorMessage: { type: String },
    sentAt: { type: Date },
  },
  { timestamps: true },
);

// ایندکس‌ها
smsRecipientLogSchema.index({ campaignId: 1, status: 1 });
smsRecipientLogSchema.index({ userId: 1, createdAt: -1 });
smsRecipientLogSchema.index({ status: 1, createdAt: -1 });

// TTL: پاک شدن خودکار بعد از ۹۰ روز (اختیاری)
smsRecipientLogSchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: 60 * 60 * 24 * 90 },
);

export const SmsRecipientLogModel = mongoose.model<SmsRecipientLogDocument>(
  "SmsRecipientLog",
  smsRecipientLogSchema,
);
