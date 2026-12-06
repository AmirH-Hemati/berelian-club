import { useMutation, useQueryClient } from "@tanstack/react-query";
import { markMessagesAsRead } from "../services/chatServices";

export const useMarkMessagesAsRead = () => {
  const queryClient = useQueryClient();

  const {
    mutate: markAsRead,
    isPending,
    isError,
    error,
  } = useMutation({
    mutationFn: markMessagesAsRead,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["my-active-requests"],
      });
    },
  });

  return {
    markAsRead,
    isPending,
    isError,
    error,
  };
};
