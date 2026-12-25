import { useQuery, keepPreviousData } from "@tanstack/react-query";

import { contractReminderService } from "../services/contract-reminder.service";

import { useTableQuery } from "@/hooks/useTableQuery";
import { AxiosError } from "axios";
import { useSearchParams } from "next/navigation";

type ApiError = {
  message: string;
};

export function useContracts() {
  const tableQuery = useTableQuery();
  const searchParams = useSearchParams();

  const query = {
    ...tableQuery,
    expiry: searchParams.get("expiry") || "all",
  };

  const { data, isLoading, isError, refetch, error } = useQuery({
    queryKey: ["contracts", query],
    queryFn: () => contractReminderService.getContracts(query),

    placeholderData: keepPreviousData,

    staleTime: 30_000,
  });
  return {
    contracts: data?.data ?? [],
    pagination: data?.pagination ?? null,
    isLoading,
    isError,
    refetch,
    error: error as AxiosError<ApiError> | null,
  };
}
