import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { reminderTemplateSettingsService } from "../services/reminder-template-settings.service";


export const birthdayTemplateKeys = {
  setting: ["reminder-template-setting", "birthday"],
  templates: ["sms-templates"],
};

export function useBirthdayTemplateSetting() {
  return useQuery({
    queryKey: birthdayTemplateKeys.setting,
    queryFn: reminderTemplateSettingsService.getBirthdaySetting,
  });
}

export function useUpdateBirthdayTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: reminderTemplateSettingsService.updateBirthdayTemplate,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: birthdayTemplateKeys.setting,
      });
    },
  });
}
