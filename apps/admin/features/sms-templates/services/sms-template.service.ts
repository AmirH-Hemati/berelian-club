import { buildQueryParams, GetRequestsParams } from "@/utils/buildQueryParams";
import { axiosInstance } from "@repo/auth";

export async function createTemplate(data: any) {
  const response = await axiosInstance.post("/sms-templates", data);

  return response.data.data;
}

export async function getVariables() {
  const response = await axiosInstance.get("/sms-templates/variables");

  return response.data.data;
}

export async function getAllTemplates(query: GetRequestsParams) {
  const params = buildQueryParams({
    ...query,
  });
  const response = await axiosInstance.get(`/sms-templates?${params}`);

  return response.data;
}

export async function updateSmsTemplate(
  id: string,
  data: {
    name: string;
    description?: string;
    content: string;
  },
) {
  const response = await axiosInstance.patch(`/sms-templates/${id}`, data);

  return response.data.data;
}

export const toggleSmsTemplateActive = async (id: string) => {
  const { data } = await axiosInstance.patch(
    `/sms-templates/${id}/toggle-active`,
  );

  return data;
};

export async function deleteSmsTemplate(id: string) {
  const response = await axiosInstance.delete(`/sms-templates/${id}`);

  return response.data.data;
}
