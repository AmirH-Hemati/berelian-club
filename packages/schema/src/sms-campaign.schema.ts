import { z } from "zod";
import { UserType } from "./user.schema.js";

export const smsRecipientRoleSchema = z.enum([
  "all",
  "investor",
  "admin",
  "consultant",
  "reception",
]);

export const createSmsCampaignSchema = z.object({
  recipientRole: smsRecipientRoleSchema.nonoptional(
    "گیرندگان کمپین پیامکی نمیتواند خالی باشد",
  ),

  templateId: z.string().min(1, "لطفاً یک تمپلت پیامکی انتخاب کنید"),
});

export type CreateSmsCampaignInput = z.infer<typeof createSmsCampaignSchema>;

export type SmsRecipientRole = z.infer<typeof smsRecipientRoleSchema>;

export type SmsCampaign = {
  _id: string;
  template: string;
  templateSnapshot: {
    name: string;
    content: string;
    variables: string[];
  };
  recipientRole: "all" | "investor" | "admin" | "consultant" | "reception";
  createdBy: UserType;
  totalRecipients: number;
  queuedCount: number;
  sentCount: number;
  failedCount: number;
  status: "queued" | "processing" | "completed" | "failed";
  startedAt: Date;
  completedAt: Date;
  createdAt: string;
  updatedAt: string;
};
