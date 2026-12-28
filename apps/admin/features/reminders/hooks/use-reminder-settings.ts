"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { ReminderType } from "../config/reminders.config";

import { reminderTemplateSettingsService } from "../services/reminder-template-settings.service";
import { UpdateReminderTemplateSettingInput } from "../types/reminder.types";


export const reminderKeys = {
  all: ["reminder-template-settings"] as const,

  detail: (type: ReminderType) => ["reminder-template-settings", type] as const,
};

export function useReminderSettings() {
  return useQuery({
    queryKey: reminderKeys.all,
    queryFn: () => reminderTemplateSettingsService.getAll(),
  });
}

export function useUpdateReminderSetting() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      type,
      data,
    }: {
      type: ReminderType;
      data: UpdateReminderTemplateSettingInput;
    }) => reminderTemplateSettingsService.update(type, data),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: reminderKeys.all,
      });
    },
  });
}
