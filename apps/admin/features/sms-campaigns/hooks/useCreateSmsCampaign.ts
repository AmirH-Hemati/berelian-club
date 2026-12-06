import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { createSmsCampaign } from "../services/smsCampaign.service";
import axios from "axios";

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
        axios.isAxiosError(error)
          ? error?.response?.data?.message
          : "خطا در ایجاد کمپین پیامکی",
      );
    },
  });
}
