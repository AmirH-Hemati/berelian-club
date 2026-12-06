import { useQuery } from "@tanstack/react-query";
import {
  getCampaignLogs,
  GetCampaignLogsParams,
} from "../services/smsCampaign.service";
import { PaginatedResponse, Pagination, SmsLog } from "../types/smsCampaign";

export const useGetCampaignLogs = (
  campaignId: string,
  query: GetCampaignLogsParams = {},
) => {
  const {
    data = {} as PaginatedResponse<SmsLog>,
    isLoading,
    isError,
    refetch,
    error,
  } = useQuery({
    queryKey: ["sms-campaign-logs", campaignId, query],
    queryFn: () => getCampaignLogs(campaignId, query),
    enabled: Boolean(campaignId),
    placeholderData: (previousData) => previousData,
  });

  return {
    logs: data.data ?? [],
    pagination: data.pagination as Pagination | undefined,
    isLoading,
    isError,
    refetch,
    error,
  };
};
