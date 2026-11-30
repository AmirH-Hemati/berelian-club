import { z } from "zod";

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
  templateId: string;
  recipientRole: SmsRecipientRole;
  status: "pending" | "processing" | "completed" | "failed";
  totalRecipients: number;
  sentCount: number;
  failedCount: number;
  createdAt: string;
};
