import mongoose from "mongoose";

export type SmsOutboxStatus = "pending" | "processing" | "published";
export type SmsOutboxSource = "campaign" | "reminder";

export interface SmsOutboxDocument extends mongoose.Document {
  eventType: "sms.send";
  source: SmsOutboxSource;

  campaignId?: mongoose.Types.ObjectId;
  recipientId: mongoose.Types.ObjectId;
  localId: string;

  payload: Record<string, unknown>;

  status: SmsOutboxStatus;

  attempts: number;
  nextAttemptAt: Date;

  lockedUntil?: Date;
  lockToken?: string;

  publishedAt?: Date;
  lastError?: string;

  createdAt: Date;
  updatedAt: Date;
}

const smsOutboxSchema = new mongoose.Schema<SmsOutboxDocument>(
  {
    eventType: {
      type: String,
      enum: ["sms.send"],
      required: true,
      default: "sms.send",
    },
    source: {
      type: String,
      enum: ["campaign", "reminder"],
      required: true,
    },
    campaignId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SmsCampaign",
    },
    recipientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    localId: {
      type: String,
      required: true,
    },
    payload: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "processing", "published"],
      default: "pending",
      required: true,
    },
    attempts: {
      type: Number,
      default: 0,
      min: 0,
    },
    nextAttemptAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
    lockedUntil: Date,
    lockToken: String,
    publishedAt: Date,
    lastError: String,
  },
  {
    timestamps: true,
  },
);

smsOutboxSchema.index({ localId: 1 }, { unique: true });

smsOutboxSchema.index({
  status: 1,
  nextAttemptAt: 1,
  createdAt: 1,
});

smsOutboxSchema.index({
  status: 1,
  lockedUntil: 1,
});

const SmsOutboxModel = mongoose.model<SmsOutboxDocument>(
  "SmsOutbox",
  smsOutboxSchema,
);

export default SmsOutboxModel;
