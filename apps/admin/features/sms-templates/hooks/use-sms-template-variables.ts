import { useQuery } from "@tanstack/react-query";
import { getVariables } from "../services/sms-template.service";

export function useSmsTemplateVariables() {
  const {
    data: availableVariables = [],
    isLoading: isLoadingVariables,
    isError: isVariablesError,
  } = useQuery({
    queryKey: ["sms-template-variables"],
    queryFn: getVariables,
    staleTime: 1000 * 60 * 60 * 24,
  });

  return {
    availableVariables,
    isLoadingVariables,
    isVariablesError,
  };
}
