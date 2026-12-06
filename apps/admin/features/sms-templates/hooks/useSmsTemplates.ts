import { useQuery } from "@tanstack/react-query";
import { getAllTemplates } from "../services/sms-template.service";

export function useSmsTemplates() {
  const {
    data = {},
    isLoading,
    isError,
    refetch,
    error,
  } = useQuery({
    queryKey: ["sms-templates"],
    queryFn: getAllTemplates,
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
