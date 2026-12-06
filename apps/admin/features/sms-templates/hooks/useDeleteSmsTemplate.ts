"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteSmsTemplate } from "../services/sms-template.service";
import { toast } from "react-toastify";
import axios from "axios";

export function useDeleteSmsTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteSmsTemplate(id),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sms-templates"] });
      toast.success("قالب پیامکی با موفقیت حذف شد");
    },

    onError: (error) => {
      toast.error(
        axios.isAxiosError(error)
          ? error?.response?.data?.message
          : "خطا در حذف قالب پیامکی",
      );
    },
  });
}
