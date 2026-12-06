"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateSmsTemplate } from "../services/sms-template.service";
import { toast } from "react-toastify";
import axios from "axios";

export function useUpdateSmsTemplate() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: {
        name: string;
        description?: string;
        content: string;
      };
    }) => updateSmsTemplate(id, data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["sms-templates"],
      });

      toast.success("قالب پیامکی با موفقیت ویرایش شد");
    },

    onError: (error) => {
      toast.error(
        axios.isAxiosError(error)
          ? error.response?.data?.message
          : "ویرایش قالب پیامکی با خطا مواجه شد",
      );
    },
  });

  return {
    updateTemplate: mutation.mutateAsync,
    isUpdating: mutation.isPending,
  };
}
