import { axiosInstance } from "@repo/auth";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";

export type BankInquiryInput = {
  iban: string;
};

export type BankInquiryResult = {
  iban: string;
  name: string;
  bankName: string;
  isTransferable: boolean;
};

type BankInquiryResponse = {
  status: "success";
  message: string;
  data: {
    bankInfo: BankInquiryResult;
  };
};

type BankInquiryErrorResponse = {
  message?: string;
  status?: string;
  err?: {
    message?: string;
    statusCode?: number;
    status?: string;
  };
};

const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError<BankInquiryErrorResponse>(error)) {
    return (
      error.response?.data?.message ||
      error.response?.data?.err?.message ||
      "استعلام اطلاعات بانکی ناموفق بود."
    );
  }

  return "خطای غیرمنتظره‌ای رخ داده است.";
};

export function useInquiryUserBank() {
  const mutation = useMutation({
    mutationFn: async ({
      iban,
    }: BankInquiryInput): Promise<BankInquiryResult> => {
      const { data } = await axiosInstance.post<BankInquiryResponse>(
        "/userBank/bank/inquiry",
        { iban: iban },
      );

      return data.data.bankInfo;
    },
  });

  return {
    inquiryUserBankAsync: mutation.mutateAsync,
    isChecking: mutation.isPending,
    error: mutation.error ? { message: getErrorMessage(mutation.error) } : null,
    resetInquiry: mutation.reset,
  };
}
