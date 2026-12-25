import { axiosInstance } from "@repo/auth";
import { CreateSmsCampaignInput, SmsCampaign } from "@repo/schema";

import type { SmsLog, PaginatedResponse } from "../types/smsCampaign";
import { buildQueryParams, GetRequestsParams } from "@/utils/buildQueryParams";

export async function createSmsCampaign(payload: CreateSmsCampaignInput) {
  const response = await axiosInstance.post("/sms-campaigns", payload);

  return response.data.data;
}

export async function getSmsCampaigns(query: GetRequestsParams) {
  const params = buildQueryParams({
    ...query,
  });
  const response = await axiosInstance.get(`/sms-campaigns?${params}`);

  return response.data;
}

export async function deleteSmsCampaigns(id: string) {
  const response = await axiosInstance.delete(`/sms-campaigns/${id}`);

  return response.data.data;
}

export interface GetCampaignLogsParams {
  page?: number;
  limit?: number;
}

export const getCampaignById = async (
  campaignId: string,
): Promise<SmsCampaign> => {
  const { data } = await axiosInstance.get(`/sms-campaigns/${campaignId}`);

  return data.data ?? data;
};

export const getCampaignLogs = async (
  campaignId: string,
  params: GetCampaignLogsParams,
): Promise<PaginatedResponse<SmsLog>> => {
  const { data } = await axiosInstance.get(
    `/sms-campaigns/${campaignId}/logs`,
    {
      params,
    },
  );

  return {
    data: data.data ?? [],
    pagination: data.pagination ?? {
      page: params.page ?? 1,
      limit: params.limit ?? 10,
      total: 0,
      totalPages: 1,
    },
  };
};
