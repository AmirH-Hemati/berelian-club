"use client";

import { useQuery } from "@tanstack/react-query";
import { getSmsCampaigns } from "../services/smsCampaign.service";

export function useSmsCampaigns() {
  const query = useQuery({
    queryKey: ["sms-campaigns"],
    queryFn: getSmsCampaigns,
  });

  return {
    campaigns: query?.data?.data ?? [],
    pagination: query?.data?.pagination ?? null,
    isLoading: query?.isLoading,
    isError: query?.isError,
    error: query?.error,
    refetch: query?.refetch,
  };
}
