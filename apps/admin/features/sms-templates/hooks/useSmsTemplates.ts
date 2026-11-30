import { useQuery } from "@tanstack/react-query";
import { getAllTemplates } from "../services/sms-template.service";

export function useSmsTemplates() {
  return useQuery({
    queryKey: ["sms-templates"],
    queryFn: getAllTemplates,
  });
}
