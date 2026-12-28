export const REMINDER_TYPES = [
  "birthday",
  "contract_start",
  "contract_expiry",
  "request_approved",
  "consultation_approved",
] as const;

export type ReminderType = (typeof REMINDER_TYPES)[number];

export type ExtraRecipient = {
  id: string;
  name: string;
  phoneNumber: string;
};

export type UpdateReminderTemplateSettingInput = {
  smsTemplateId: string;
  isActive?: boolean;

  extraRecipients?: ExtraRecipient[];
  extraRecipientsTemplateId?: string | null;
};
