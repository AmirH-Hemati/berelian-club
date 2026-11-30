import mongoose from "mongoose";
import type { SmsRecipientRole } from "@repo/schema";

export type SmsCampaignStatus =
  "queued" | "processing" | "completed" | "partially_failed" | "failed";

export interface SmsCampaignDocument extends mongoose.Document {
  template: mongoose.Types.ObjectId;

  templateSnapshot: {
    name: string;
    content: string;
    variables: string[];
  };

  recipientRole: SmsRecipientRole;

  createdBy: mongoose.Types.ObjectId;

  totalRecipients: number;
  queuedCount: number;
  sentCount: number;
  failedCount: number;

  status: SmsCampaignStatus;

  startedAt?: Date;
  completedAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}
