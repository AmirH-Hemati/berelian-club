import { useQuery } from "@tanstack/react-query";
import { getRequests } from "../services/requestsService";
import { useTableQuery } from "@/hooks/useTableQuery";
import { useSearchParams } from "next/navigation";

export function useRequests() {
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
    error
  } = useQuery({
    queryFn: () => getRequests(query),
    queryKey: ["requests", query],
  });

  return {
    requests: data.data ?? [],
    pagination: data.pagination ?? null,
    isLoading,
    isError,
    refetch,
    error
  };
}
