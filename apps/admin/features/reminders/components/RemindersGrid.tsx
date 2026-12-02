"use client";

import { remindersConfig } from "../config/reminders.config";
import { ReminderCard } from "./ReminderCard";
import { useBirthdayTemplateSetting } from "../hooks/use-birthday-template-setting";

export function RemindersGrid() {
  const birthdayQuery = useBirthdayTemplateSetting();

  const isConfiguredByType: Record<string, boolean | undefined> = {
    birthday: birthdayQuery.isLoading
      ? undefined
      : !!birthdayQuery.data?.smsTemplate,
    // وقتی reminderهای بعدی اومدن، اینجا queryشون رو اضافه کن
    // "contract-expiry": contractExpiryQuery.data?.smsTemplate ?? false,
  };

  const isLoadingByType: Record<string, boolean | undefined> = {
    birthday: birthdayQuery.isLoading,
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {remindersConfig.map((reminder) => (
        <ReminderCard
          key={reminder.type}
          reminder={reminder}
          isConfigured={isConfiguredByType[reminder.type]}
          isLoading={isLoadingByType[reminder.type]}
        />
      ))}
    </div>
  );
}
