export interface SmsProvider {
  sendOtp(phoneNumber: string, code: string): Promise<void>;
  sendSms(phoneNumber: string, message: string, localId: string): Promise<void>;
}
