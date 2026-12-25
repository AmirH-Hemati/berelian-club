"use client";

import { useQuery } from "@tanstack/react-query";
import { getAllUsers } from "../services/usersServices";
import { useTableQuery } from "@/hooks/useTableQuery";
import { useSearchParams } from "next/navigation";
import { AxiosError } from "axios";

type ApiError = {
  message: string;
};

export function useGetUsers() {
  const searchParams = useSearchParams();
  const tableQuery = useTableQuery();

  const query = {
    ...tableQuery,
    role: searchParams.get("role") ?? "",
    isActive: searchParams.get("isActive") ?? "",
    sort: searchParams.get("sort") || "-createdAt",
  };

  const {
    data = {},
    isLoading,
    isError,
    refetch,
    error,
  } = useQuery({
    queryKey: ["users", query],
    queryFn: () => getAllUsers(query),
  });

  return {
    users: data.data ?? [],
    pagination: data.pagination ?? null,
    isLoading,
    isError,
    refetch,
    error: error as AxiosError<ApiError> | null,
  };
}
