import axios from "axios";
import { AppError } from "../../utils/AppError.js";

type ZohalInquiryResponse = {
  result: number;
  response_body: {
    data: {
      name: string;
      IBAN: string;
      bank_name: string;
    };
    message: string;
    error_code: string | number | null;
  };
};

export type BankInquiryResult = {
  accountHolderName: string;
  iban: string;
  bankName: string;
};

export class BankInquiryService {
  private readonly apiUrl = process.env.ZOHAL_BANK_INQUIRY_API_URL;
  private readonly token = process.env.ZOHAL_BANK_INQUIRY_TOKEN;

  async cardToIban(cardNumber: string): Promise<BankInquiryResult> {
    if (!this.apiUrl || !this.token) {
      throw new AppError(
        "تنظیمات سرویس استعلام بانکی در سرور تعریف نشده است",
        500,
      );
    }

    try {
      const { data } = await axios.post<ZohalInquiryResponse>(
        this.apiUrl,
        { card_number: cardNumber },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${this.token}`,
          },
          timeout: 15000,
        },
      );

      if (data.result !== 1 || data.response_body.error_code != null) {
        throw new AppError(
          data.response_body.message || "استعلام اطلاعات بانکی ناموفق بود",
          422,
        );
      }

      return {
        accountHolderName: data.response_body.data.name,
        iban: data.response_body.data.IBAN,
        bankName: data.response_body.data.bank_name,
      };
    } catch (error) {
      if (error instanceof AppError) throw error;

      if (axios.isAxiosError(error)) {
        throw new AppError(
          error.response?.data?.response_body?.message ||
            "خطا در ارتباط با سرویس استعلام بانکی",
          502,
        );
      }

      throw error;
    }
  }
}
