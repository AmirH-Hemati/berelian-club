import { axiosInstance } from "@repo/auth";

import type { ReminderType } from "../config/reminders.config";

import type {
  ReminderTemplateSetting,
  UpdateReminderTemplateSettingInput,
} from "../types/reminder.types";

const BASE_URL = "/reminder-template-settings";

export const reminderTemplateSettingsService = {
  // دریافت تمام تنظیمات یادآوری
  async getAll(): Promise<ReminderTemplateSetting[]> {
    const response = await axiosInstance.get(BASE_URL);

    return response.data.data;
  },

  // دریافت تنظیمات یک نوع یادآوری
  async getByType(type: ReminderType): Promise<ReminderTemplateSetting | null> {
    const response = await axiosInstance.get(`${BASE_URL}/${type}`);

    return response.data.data;
  },

  // انتخاب یا تغییر تمپلت پیامک
  async update(
    type: ReminderType,
    data: UpdateReminderTemplateSettingInput,
  ): Promise<ReminderTemplateSetting> {
    const response = await axiosInstance.put(`${BASE_URL}/${type}`, data);

    return response.data.data;
  },

  // فعال یا غیرفعال کردن یادآوری
  async setActive(
    type: ReminderType,
    isActive: boolean,
  ): Promise<ReminderTemplateSetting> {
    const response = await axiosInstance.patch(`${BASE_URL}/${type}/active`, {
      isActive,
    });

    return response.data.data;
  },

  // حذف تنظیمات یادآوری
  async delete(type: ReminderType): Promise<void> {
    await axiosInstance.delete(`${BASE_URL}/${type}`);
  },
};
