import { axiosInstance } from "@repo/auth";

export type ReminderType = "birthday" | "contract_start" | "contract_expiry";

export interface SmsTemplate {
  _id: string;
  name: string;
  content: string;
  isActive: boolean;
}

export interface ReminderTemplateSetting {
  _id: string;
  reminderType: ReminderType;
  smsTemplate: SmsTemplate | string | null;
  isActive: boolean;
}

export interface UpdateReminderTemplatePayload {
  smsTemplateId: string;
}

const BASE_URL = "/reminder-template-settings";

export const reminderTemplateSettingsService = {
  // دریافت تنظیمات Reminder
  async getBirthdaySetting(): Promise<ReminderTemplateSetting | null> {
    const response = await axiosInstance.get(`${BASE_URL}/birthday`);

    return response.data.data;
  },

  // انتخاب تمپلت برای تولد
  async updateBirthdayTemplate(
    payload: UpdateReminderTemplatePayload,
  ): Promise<ReminderTemplateSetting> {
    const response = await axiosInstance.put(`${BASE_URL}/birthday`, payload);

    return response.data.data;
  },
};
