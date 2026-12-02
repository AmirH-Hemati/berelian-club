"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteSmsTemplate } from "../services/sms-template.service";
import { toast } from "react-toastify";

export function useDeleteSmsTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteSmsTemplate(id),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sms-templates"] });
      queryClient.invalidateQueries({ queryKey: ["sms-campaigns"] });
      toast.success("قالب پیامکی با موفقیت حذف شد");
    },
  });
}
