"use client";
import { useQuery } from "@tanstack/react-query";
import { getMyFiles } from "../services/uploadServices";
import { useTableQuery } from "@/hooks/useTableQuery";
import { useSearchParams } from "next/navigation";

export function useMyFiles() {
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
  } = useQuery({
    queryKey: ["userFiles", query],
    queryFn: () => getMyFiles(query),
  });

  return {
    files: data?.data ?? [],
    pagination: data?.pagination ?? null,
    isLoading,
    isError,
    refetch,
  };
}
