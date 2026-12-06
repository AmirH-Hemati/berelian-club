export type SmsSendResult = {
  providerMessageId: string;
  providerStatus: number;
  providerStatusMessage: string;
  cost?: number;
};

export type KavenegarVerifyResponse = {
  return: { status: number; message: string };
  entries: Array<{
    messageid: number;
    message: string;
    status: number;
    statustext: string;
    sender: string;
    receptor: string;
    date: number;
    cost: number;
  }>;
};

export interface SmsProvider {
  sendOtp(phoneNumber: string, code: string): Promise<void>;
  sendSms(
    phoneNumber: string,
    message: string,
    localId: string,
  ): Promise<SmsSendResult>;
}
