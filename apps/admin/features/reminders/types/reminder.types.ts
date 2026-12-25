import type { ReminderType } from "../config/reminders.config";

export type SmsTemplate = {
  _id: string;
  name: string;
  content: string;
  isActive: boolean;
};

export type ReminderTemplateSetting = {
  _id: string;
  reminderType: ReminderType;
  smsTemplate: SmsTemplate | string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type UpdateReminderTemplateInput = {
  smsTemplateId: string;
  isActive?: boolean;
};

export type ReminderStatus = "active" | "inactive" | "unconfigured";
