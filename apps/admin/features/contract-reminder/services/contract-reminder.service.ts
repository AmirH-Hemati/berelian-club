import { axiosInstance } from "@repo/auth";

import type {
  ContractFilters,
  ContractsResponse,
  SmsRecipientPayload,
} from "../types/contract.types";
import { buildQueryParams, GetRequestsParams } from "@/utils/buildQueryParams";

export interface SendContractReminderResponse {
  success: boolean;
  message: string;
  data: {
    queued: number;
    failed: number;
    message: string;
  };
}

export const contractReminderService = {
  async getContracts(query: GetRequestsParams): Promise<ContractsResponse> {
    const params = buildQueryParams({
      ...query,
    });

    const { data } = await axiosInstance.get<ContractsResponse>(
      `/contracts?${params}`,
    );

    return data;
  },

  async sendContractReminder(
    payload: SmsRecipientPayload[],
  ): Promise<SendContractReminderResponse> {
    const { data } = await axiosInstance.post<SendContractReminderResponse>(
      "/contracts/reminder",
      payload,
    );

    return data;
  },
};
