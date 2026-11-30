import type { SmsProvider } from "./sms.provider.js";

export class SmsService implements SmsProvider {
  async sendOtp(phoneNumber: string, code: string): Promise<void> {
    console.log(`Sending OTP ${code} to ${phoneNumber}`);
  }

  async sendSms(
    phoneNumber: string,
    message: string,
    localId: string,
  ): Promise<void> {
    console.log("========== SMS TEST ==========");
    console.log("Phone Number:", phoneNumber);
    console.log("Message:", message);
    console.log("Local ID:", localId);
    console.log("=============================");
  }
}
