"use client";

import { useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";

import { getMyActiveRequests } from "../services/requestServices";
import { useTableQuery } from "@/hooks/useTableQuery";

type ApiError = {
  message: string;
};

export function useMyActiveRequests() {
  const tableQuery = useTableQuery();

  const query = {
    ...tableQuery,
  };

  const { data, isLoading, isError, refetch, error } = useQuery({
    queryKey: ["my-active-requests", query],
    queryFn: () => getMyActiveRequests(query),
    retry: false,
  });

  console.log(data);
  return {
    requests: data?.data ?? [],
    pagination: data?.pagination ?? null,
    isLoading,
    isError,
    refetch,
    error: error as AxiosError<ApiError> | null,
  };
}
