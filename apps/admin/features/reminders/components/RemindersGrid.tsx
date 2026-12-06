"use client";

import { BellRing, Settings2 } from "lucide-react";
import { remindersConfig } from "../config/reminders.config";
import { ReminderCard } from "./ReminderCard";
import { useBirthdayTemplateSetting } from "../hooks/use-birthday-template-setting";

export function RemindersGrid() {
  const birthdayQuery = useBirthdayTemplateSetting();

  const isConfiguredByType: Record<string, boolean | undefined> = {
    birthday: birthdayQuery.isLoading
      ? undefined
      : !!birthdayQuery.data?.smsTemplate,
  };

  const isLoadingByType: Record<string, boolean | undefined> = {
    birthday: birthdayQuery.isLoading,
  };

  return (
    <section className="space-y-4 border px-4 py-4 rounded-xl bg-card">
      {/* Section Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <BellRing className="size-5" />
          </div>

          <div className="space-y-1">
            <h2 className="text-sm font-bold text-foreground">
              یادآورهای پیامکی
            </h2>
            <p className="text-xs text-muted-foreground">
              مدیریت و تنظیم پیامک‌های خودکار سیستم
            </p>
          </div>
        </div>

        <div className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex">
          <Settings2 className="size-3.5" />
          <span>{remindersConfig.length} یادآور</span>
        </div>
      </div>

      {/* Reminder Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {remindersConfig.map((reminder) => (
          <ReminderCard
            key={reminder.type}
            reminder={reminder}
            isConfigured={isConfiguredByType[reminder.type]}
            isLoading={isLoadingByType[reminder.type]}
          />
        ))}
      </div>
    </section>
  );
}
