import { axiosInstance } from "@repo/auth";

export async function createTemplate(data: any) {
  const response = await axiosInstance.post("/sms-templates", data);

  return response.data.data;
}

export async function getVariables() {
  const response = await axiosInstance.get("/sms-templates/variables");

  return response.data.data;
}

export async function getAllTemplates() {
  const response = await axiosInstance.get("/sms-templates");

  return response.data.data;
}
