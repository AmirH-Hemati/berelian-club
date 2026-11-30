export interface SmsJobData {
  campaignId: string;
  recipientId: string;
  localId: string;
}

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
