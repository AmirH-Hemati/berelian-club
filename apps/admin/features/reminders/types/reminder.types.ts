import { SmsMessageConfig } from "@/features/contract-reminder/types/contract.types";
import type { ReminderType } from "../config/reminders.config";

export type SmsTemplate = {
  _id: string;
  name: string;
  content: string;
  isActive: boolean;
};

export type ReminderExtraRecipient = {
  id: string;
  name: string;
  phoneNumber: string;
};
export type ReminderTemplateSetting = {
  _id: string;

  reminderType: ReminderType;

  smsTemplate: SmsTemplate | string;

  isActive: boolean;

  extraRecipients: ReminderExtraRecipient[];

  extraRecipientsTemplate?: SmsTemplate | string | null;

  createdAt: string;

  updatedAt: string;
};

export type UpdateReminderTemplateSettingInput = {
  smsTemplateId: string;

  isActive?: boolean;

  extraRecipients?: ReminderExtraRecipient[];

  extraRecipientsTemplateId?: string | null;
};

export type ReminderStatus = "active" | "inactive" | "unconfigured";
