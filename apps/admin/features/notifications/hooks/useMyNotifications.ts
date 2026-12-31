"use client";

import { useQuery } from "@tanstack/react-query";
import { getMyNotifications } from "../services/notificationsService";
import { useTableQuery } from "@/hooks/useTableQuery";
import { useSearchParams } from "next/navigation";

export function useMyNotifications() {
  const searchParams = useSearchParams();
  const tableQuery = useTableQuery();

  const query = {
    ...tableQuery,
    sort: searchParams.get("sort") || "-createdAt",
  };
  const {
    data = {},
    isLoading,
    isError,
    refetch,
    error,
  } = useQuery({
    queryKey: ["notifications", query],
    queryFn: () => getMyNotifications(query),
  });

  return {
    notifications: data?.data?.notifications ?? [],
    pagination: data?.pagination ?? null,
    isLoading,
    isError,
    refetch,
    error,
  };
}
