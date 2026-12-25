"use client";

import { useQuery } from "@tanstack/react-query";
import { getSmsCampaigns } from "../services/smsCampaign.service";
import { useTableQuery } from "@/hooks/useTableQuery";
import { useSearchParams } from "next/navigation";

export function useSmsCampaigns() {
  const tableQuery = useTableQuery();
  const searchParams = useSearchParams();

  const query = {
    ...tableQuery,
    sort: searchParams.get("sort") || "-createdAt",
  };

  const result = useQuery({
    queryKey: ["sms-campaigns", query],
    queryFn: () => getSmsCampaigns(query),
  });

  return {
    campaigns: result?.data?.data ?? [],
    pagination: result?.data?.pagination ?? null,
    isLoading: result?.isLoading,
    isError: result?.isError,
    error: result?.error,
    refetch: result?.refetch,
  };
}
