import { axiosInstance } from "@repo/auth";

export const markMessagesAsRead = async (requestId: string) => {
  const { data } = await axiosInstance.patch(
    `/messages/requests/${requestId}/read`,
  );
  return data;
};
