export type SMS_REMINDER_TYPES =
  | "birthday"
  | "contract_start"
  | "contract_expiry"
  | "request_approved"
  | "contract_approved"
  | "new_file_uploaded"
  | "contract_manual"
  | "consultation_approved";

export interface SmsRecipient {
  recipientType: "member" | "extra";
  recipientName: string;
  phoneNumber: string;
}

export interface SmsTemplateSnapshot {
  templateId: string | null;
  content: string;
}

export type SmsJobData =
  | {
      source: "campaign";
      campaignId: string;
      recipientId: string;
      localId: string;
    }
  | {
      source: "reminder";
      reminderType: SMS_REMINDER_TYPES;

      recipientId: string;

      userId?: string;
      contractId?: string;

      recipient?: SmsRecipient;

      templateSnapshot: SmsTemplateSnapshot;

      deduplicationKey: string;
      localId: string;
      extraRecipient?: {
        phoneNumber: string;
        recipientName: string;
      };
    };

export interface KavenegarSendParams {
  receptor: string;
  message: string;
  sender?: string;
  localid?: string;
  tag?: string;
  hide?: number;
}

export interface KavenegarSmsResult {
  messageid: number;
  message: string;
  status: number;
  statustext: string;
  sender: string;
  receptor: string;
  date: number;
  cost: number;
}

export interface KavenegarSendResponse {
  return: {
    status: number;
    message: string;
  };
  entries: KavenegarSmsResult[];
}
