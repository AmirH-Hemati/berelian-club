import { useQuery } from "@tanstack/react-query";
import { getAllTemplates } from "../services/sms-template.service";
import { useTableQuery } from "@/hooks/useTableQuery";
import { useSearchParams } from "next/navigation";

export function useSmsTemplates() {
  const tableQuery = useTableQuery();
  const searchParams = useSearchParams();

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
    queryKey: ["sms-templates", query],
    queryFn: () => getAllTemplates(query),
  });

  return {
    templates: data.data ?? [],
    pagination: data.pagination ?? null,
    isLoading,
    isError,
    refetch,
    error,
  };
}
