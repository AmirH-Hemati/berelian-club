import axios from "axios";
import type {
  KavenegarVerifyResponse,
  SmsProvider,
  SmsSendResult,
} from "./sms.provider.js";
import { AppError } from "../../utils/AppError.js";

const KAVENEGAR_BASE_URL = "https://api.kavenegar.com/v1";

const PERMANENT_SMS_CODES = new Set([
  411,
  412,
  413,
  414,
  417,
  418,
  424,
  607, // send
  422,
  426,
  428,
  431,
  432, // verify/lookup
]);
const ACCEPTED_OTP_STATUSES = new Set([1, 2, 4, 5, 10]);
type KavenegarSendResponse = {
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

type KavenegarAccountInfoResponse = {
  return: {
    status: number;
    message: string;
  };
  entries: {
    remaincredit: number;
    expiredate: number;
    type: "master" | "child";
  };
};

export type SmsAccountInfo = {
  balanceRial: number;
  balanceToman: number;
  expireDate: number;
  accountType: "master" | "child";
};

export class SmsService implements SmsProvider {
  private apiKey: string;
  private sender: string;
  private timeoutMs: number;

  constructor() {
    const apiKey = process.env.KAVENEGAR_API_KEY;
    const sender = process.env.KAVENEGAR_SENDER;
    const timeoutMs = Number(process.env.KAVENEGAR_TIMEOUT_MS ?? 10000);

    if (!apiKey) throw new Error("KAVENEGAR_API_KEY is not set");
    if (!sender) throw new Error("KAVENEGAR_SENDER is not set");

    this.apiKey = apiKey;
    this.sender = sender;
    this.timeoutMs = timeoutMs;
  }
  async getAccountInfo(): Promise<SmsAccountInfo> {
    try {
      const { data } = await axios.get<KavenegarAccountInfoResponse>(
        `${KAVENEGAR_BASE_URL}/${this.apiKey}/account/info.json`,
        {
          timeout: this.timeoutMs,
        },
      );

      if (data.return.status !== 200) {
        throw new Error(
          `Kavenegar account info error [${data.return.status}]: ${data.return.message}`,
        );
      }

      const account = data.entries;

      if (!account) {
        throw new Error("Kavenegar account info response has no entries");
      }
      return {
        balanceRial: account.remaincredit,
        balanceToman: account.remaincredit / 10,
        expireDate: account.expiredate,
        accountType: account.type,
      };
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;

        const error = new Error(
          `Kavenegar account info request failed${
            status ? ` (${status})` : ""
          }: ${status ? JSON.stringify(err.response?.data) : err.message}`,
        );

        throw error;
      }

      throw err;
    }
  }
  async sendOtp(phoneNumber: string, code: string): Promise<void> {
    const template = process.env.KAVENEGAR_OTP_TEMPLATE;

    if (!template) {
      throw new AppError(
        "در حال حاضر امکان ارسال کد تأیید وجود ندارد. لطفاً بعداً تلاش کنید.",
        500,
      );
    }

    try {
      const { data } = await axios.get<KavenegarVerifyResponse>(
        `${KAVENEGAR_BASE_URL}/${this.apiKey}/verify/lookup.json`,
        {
          params: {
            receptor: phoneNumber,
            token: code,
            template,
          },
          timeout: this.timeoutMs,
        },
      );

      if (data.return.status !== 200) {
        const isPermanent = PERMANENT_SMS_CODES.has(data.return.status);

        const error = new AppError(
          isPermanent
            ? "ارسال کد تأیید امکان‌پذیر نیست. لطفاً شماره همراه خود را بررسی کنید."
            : "ارسال کد تأیید با مشکل مواجه شد. لطفاً دوباره تلاش کنید.",
          isPermanent ? 400 : 502,
        );

        error.code = data.return.status;
        error.errmsg = `Kavenegar verify error: ${data.return.message}`;

        throw error;
      }

      const entry = data.entries?.[0];

      if (!entry) {
        const error = new AppError(
          "ارسال کد تأیید با مشکل مواجه شد. لطفاً دوباره تلاش کنید.",
          502,
        );

        error.errmsg = "Kavenegar verify response has no entries";

        throw error;
      }

      if (!ACCEPTED_OTP_STATUSES.has(entry.status)) {
        const error = new AppError(
          "ارسال کد تأیید انجام نشد. لطفاً چند لحظه دیگر دوباره تلاش کنید.",
          502,
        );

        error.code = entry.status;
        error.errmsg = `Kavenegar verify failed: ${entry.statustext}`;

        throw error;
      }
    } catch (err) {
      if (err instanceof AppError) {
        throw err;
      }

      if (axios.isAxiosError(err)) {
        const httpStatus = err.response?.status;
        const responseData = err.response?.data;

        const error = new AppError(
          "ارتباط با سرویس ارسال پیامک برقرار نشد. لطفاً دوباره تلاش کنید.",
          503,
        );

        error.errmsg = httpStatus
          ? `Kavenegar HTTP error (${httpStatus}): ${JSON.stringify(responseData ?? err.message)}`
          : `Kavenegar connection error: ${err.message}`;

        throw error;
      }

      const error = new AppError(
        "در ارسال کد تأیید مشکلی پیش آمد. لطفاً دوباره تلاش کنید.",
        500,
      );

      error.errmsg = err instanceof Error ? err.message : String(err);

      throw error;
    }
  }
  async sendSms(
    phoneNumber: string,
    message: string,
    localId: string,
  ): Promise<SmsSendResult> {
    try {
      const { data } = await axios.post<KavenegarSendResponse>(
        `${KAVENEGAR_BASE_URL}/${this.apiKey}/sms/send.json`,
        new URLSearchParams({
          receptor: phoneNumber,
          sender: this.sender,
          message,
          localid: localId,
        }),
        {
          timeout: this.timeoutMs,
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        },
      );

      if (data.return.status !== 200) {
        const err: any = new Error(
          `Kavenegar API error [${data.return.status}]: ${data.return.message}`,
        );

        err.kavenegarStatus = data.return.status;
        err.kavenegarStatusMessage = data.return.message;

        if (PERMANENT_SMS_CODES.has(data.return.status)) {
          err.code = "SMS_PERMANENT_ERROR";
        }

        throw err;
      }

      const entry = data.entries?.[0];

      if (!entry) {
        throw new Error("Kavenegar response has no entries");
      }

      return {
        providerMessageId: String(entry.messageid),
        providerStatus: entry.status,
        providerStatusMessage: entry.statustext,
        cost: entry.cost,
      };
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;

        const error = new Error(
          `Kavenegar HTTP error${status ? ` (${status})` : ""}: ${
            err.response?.data ? JSON.stringify(err.response.data) : err.message
          }`,
        ) as Error & {
          code?: string;
          kavenegarStatus?: number;
          kavenegarStatusMessage?: string;
        };

        error.kavenegarStatus = status;

        error.kavenegarStatusMessage =
          typeof err.response?.data === "object"
            ? (err.response?.data?.return?.message ??
              err.response?.data?.message)
            : undefined;

        if (status === 401 || status === 403) {
          error.code = "SMS_PERMANENT_ERROR";
        }

        throw error;
      }

      throw err;
    }
  }
}
