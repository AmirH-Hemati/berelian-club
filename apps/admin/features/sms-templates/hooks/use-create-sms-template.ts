import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "react-toastify";
import { createTemplate } from "../services/sms-template.service";

export function useCreateSmsTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: any) => createTemplate(data),

    onSuccess: async () => {
      toast.success("قالب پیامکی با موفقیت ایجاد شد");

      await queryClient.invalidateQueries({
        queryKey: ["sms-templates"],
      });
    },

    onError: (error) => {
      toast.error("ایجاد قالب پیامکی با خطا مواجه شد");
      console.error(error);
    },
  });
}
