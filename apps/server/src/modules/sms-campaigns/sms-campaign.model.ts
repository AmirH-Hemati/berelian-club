import mongoose, { Query } from "mongoose";

import type { SmsCampaignDocument } from "./sms-campaign.types.js";

const smsCampaignSchema = new mongoose.Schema<SmsCampaignDocument>(
  {
    template: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SmsTemplate",
      required: true,
    },

    templateSnapshot: {
      name: {
        type: String,
        required: true,
      },

      content: {
        type: String,
        required: true,
      },

      variables: {
        type: [String],
        default: [],
      },
    },

    recipientRole: {
      type: String,
      enum: ["investor", "admin", "consultant", "reception"],
      required: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    totalRecipients: {
      type: Number,
      default: 0,
      min: 0,
    },

    queuedCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    sentCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    failedCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    status: {
      type: String,
      enum: ["queued", "processing", "sent", "failed", "delivered"],
      default: "queued",
      index: true,
    },

    startedAt: {
      type: Date,
    },

    completedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

smsCampaignSchema.pre<Query<SmsCampaignDocument, SmsCampaignDocument>>(
  /^find/,
  function () {
    this.populate("createdBy", "firstName lastName photo");
  },
);

smsCampaignSchema.index({ createdAt: -1 });
smsCampaignSchema.index({ createdBy: 1, createdAt: -1 });
smsCampaignSchema.index({ status: 1, createdAt: -1 });

const SmsCampaignModel = mongoose.model<SmsCampaignDocument>(
  "SmsCampaign",
  smsCampaignSchema,
);

export default SmsCampaignModel;
