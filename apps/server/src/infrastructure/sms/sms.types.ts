export type SMS_REMINDER_TYPES =
  | "birthday"
  | "contract_start"
  | "contract_expiry"
  | "request_approved"
  | "contract_approved"
  | "new_file_uploaded";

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
      templateSnapshot: {
        templateId: string;
        content: string;
      };
      deduplicationKey: string;
      localId: string;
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
