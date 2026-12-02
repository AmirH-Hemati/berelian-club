import { axiosInstance } from "@repo/auth";
import { CreateSmsCampaignInput } from "@repo/schema";

export async function createSmsCampaign(payload: CreateSmsCampaignInput) {
  const response = await axiosInstance.post("/sms-campaigns", payload);

  return response.data.data;
}

export async function getSmsCampaigns() {
  const response = await axiosInstance.get("/sms-campaigns");

  return response.data.data;
}
export async function deleteSmsCampaigns(id: string) {
  const response = await axiosInstance.delete(`/sms-campaigns/${id}`);

  return response.data.data;
}
