import { useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@repo/auth";
import { isAxiosError } from "axios";
import { toast } from "react-toastify";

interface SendFileToUsersInput {
  fileId: string;
  userIds: string[];
}

interface SendFileToUsersResponse {
  message?: string;
  data: {
    file: string;
    count: number;
    userIds: string[];
  };
}

export function useSendFileToUsers() {
  const queryClient = useQueryClient();

  const { mutate: sendFileToUsers, isPending: isSending } = useMutation({
    mutationFn: async (payload: SendFileToUsersInput) => {
      const { data } = await axiosInstance.post<SendFileToUsersResponse>(
        "/userFiles/bulk",
        payload,
      );

      return data;
    },

    onSuccess: (data) => {
      toast.success(
        data.message || "فایل با موفقیت برای کاربران انتخاب‌شده ارسال شد",
      );

      queryClient.invalidateQueries({ queryKey: ["files"] });
    },

    onError: (error) => {
      const message = isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;

      toast.error(message || "خطا در ارسال فایل");
    },
  });

  return { sendFileToUsers, isSending };
}
