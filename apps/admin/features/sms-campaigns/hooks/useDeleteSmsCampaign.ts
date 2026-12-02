"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteSmsCampaigns } from "../services/smsCampaign.service";
import { toast } from "react-toastify";

export function useDeleteSmsCampaign() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteSmsCampaigns(id),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sms-campaigns"] });
      toast.success("کمپین پیامکی با موفقیت حذف شد ");
    },
  });
}
