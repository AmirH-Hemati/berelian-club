import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { createSmsCampaign } from "../services/smsCampaign.service";

export function useCreateSmsCampaign() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createSmsCampaign,

    onSuccess: async () => {
      toast.success("کمپین پیامکی با موفقیت ایجاد شد");

      await queryClient.invalidateQueries({
        queryKey: ["sms-campaigns"],
      });
    },

    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "خطا در ایجاد کمپین پیامکی",
      );
    },
  });
}
