import axios from "axios";
import { AppError } from "../../utils/AppError.js";

type ZohalInquiryResponse = {
  result: number;
  response_body: {
    data: {
      name: string;
      IBAN: string;
      bank_name: string;
      is_transferable: boolean;
    };
    message: string;
    error_code: string | number | null;
  };
};

export type BankInquiryResult = {
  name: string;
  iban: string;
  bankName: string;
  isTransferable: boolean;
};

type ZohalWalletResponse = {
  result: number;
  response_body: {
    data: unknown;
    message: string;
    error_code: string | number | null;
  };
};

export class BankInquiryService {
  private readonly apiUrl = process.env.ZOHAL_BANK_INQUIRY_API_URL || "";
  private readonly apiBalanceUrl =
    process.env.ZOHAL_WALLET_BALANCE_API_URL || "";

  private readonly token = process.env.ZOHAL_BANK_INQUIRY_TOKEN;

  async ibanInquiry(iban: string): Promise<BankInquiryResult> {
    console.log(iban);
    if (!this.token) {
      throw new AppError(
        "توکن سرویس استعلام بانکی در سرور تعریف نشده است",
        500,
      );
    }

    try {
      const { data } = await axios.post<ZohalInquiryResponse>(
        this.apiUrl,
        {
          iban: iban,
          separated: false,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${this.token}`,
          },
          timeout: 15000,
        },
      );

      if (
        data.result !== 1 ||
        data.response_body.error_code != null ||
        !data.response_body.data
      ) {
        throw new AppError(
          data.response_body?.message || "استعلام اطلاعات بانکی ناموفق بود.",
          422,
        );
      }

      const bankInfo = data.response_body.data;

      return {
        name: bankInfo.name,
        iban,
        bankName: bankInfo.bank_name,
        isTransferable: bankInfo.is_transferable,
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      if (axios.isAxiosError(error)) {
        throw new AppError(
          error.response?.data?.response_body?.message ||
            "خطا در ارتباط با سرویس استعلام بانکی.",
          502,
        );
      }

      throw error;
    }
  }

  async getWalletBalance(): Promise<number> {
    try {
      const { data } = await axios.get<{ wallet_balance: number }>(
        "https://service.zohal.io/api/v0/financial/wallet/balance/",
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${this.token}`,
          },
          timeout: 15000,
        },
      );

      if (
        typeof data.wallet_balance !== "number" ||
        !Number.isFinite(data.wallet_balance)
      ) {
        throw new AppError("دریافت موجودی کیف پول زحل ناموفق بود.", 422);
      }

      return data.wallet_balance;
    } catch (error) {
      if (error instanceof AppError) throw error;

      if (axios.isAxiosError(error)) {
        throw new AppError(
          error.response?.data?.message ||
            "خطا در ارتباط با سرویس کیف پول زحل.",
          502,
        );
      }

      throw error;
    }
  }
}
