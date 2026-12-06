"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toggleSmsTemplateActive } from "../services/sms-template.service";
import { toast } from "react-toastify";
import axios from "axios";

export function useToggleSmsTemplateActive() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => toggleSmsTemplateActive(id),

    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: ["sms-templates"],
      });

      toast.success(response?.message || "وضعیت قالب پیامکی تغییر کرد");
    },

    onError: (error) => {
      toast.error(
        axios.isAxiosError(error)
          ? error.response?.data?.message
          : "تغییر وضعیت قالب پیامکی با خطا مواجه شد",
      );
    },
  });
}
