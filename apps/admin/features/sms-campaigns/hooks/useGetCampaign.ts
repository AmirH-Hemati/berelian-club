import { useQuery } from "@tanstack/react-query";
import { getCampaignById } from "../services/smsCampaign.service";

export const useGetCampaign = (campaignId: string) => {
  const { data, isLoading, isError, refetch, error } = useQuery({
    queryKey: ["sms-campaign", campaignId],
    queryFn: () => getCampaignById(campaignId),
    enabled: Boolean(campaignId),
  });

  return {
    campaign: data ?? null,
    isLoading,
    isError,
    refetch,
    error,
  };
};
