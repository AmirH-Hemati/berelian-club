"use client";

import { useQuery } from "@tanstack/react-query";
import type { AxiosError } from "axios";
import { getAppointments } from "../services/appointmentsService";
import { useTableQuery } from "@/hooks/useTableQuery";
import { useSearchParams } from "next/navigation";

type ApiError = {
  message: string;
};

export function useAppointments() {
  const searchParams = useSearchParams();
  const tableQuery = useTableQuery();

  const query = {
    ...tableQuery,
    status: searchParams.get("status") ?? "",
    sort: searchParams.get("sort") || "-createdAt",
  };
  const {
    data = {},
    isLoading,
    isError,
    refetch,
    error,
  } = useQuery({
    queryKey: ["appointments", query],
    queryFn: () => getAppointments(query),
  });

  return {
    appointments: data.data ?? [],
    pagination: data.pagination ?? null,
    isLoading,
    isError,
    refetch,
    error: error as AxiosError<ApiError> | null,
  };
}
