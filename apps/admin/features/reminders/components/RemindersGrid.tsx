"use client";

import { useState } from "react";
import { BellRing, CircleAlert, RefreshCw } from "lucide-react";

import { Alert, AlertDescription, Button } from "@repo/ui";

import {
  remindersConfig,
  type ReminderConfig,
} from "../config/reminders.config";

import { useReminderSettings } from "../hooks/use-reminder-settings";
import { ReminderCard } from "./ReminderCard";
import { ReminderSettingsDialog } from "./BirthdayReminderDialog";

export function RemindersGrid() {
  const {
    data: settings = [],
    isLoading,
    isError,
    refetch,
  } = useReminderSettings();

  const [selectedReminder, setSelectedReminder] =
    useState<ReminderConfig | null>(null);

  const getSetting = (type: ReminderConfig["type"]) =>
    settings.find((setting) => setting.reminderType === type);

  return (
    <section
      dir="rtl"
      className="space-y-5 rounded-2xl border bg-card p-4 sm:p-6"
    >
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <BellRing className="size-6" />
          </div>

          <div className="space-y-1">
            <h1 className="text-lg font-bold text-foreground">
              یادآورهای پیامکی
            </h1>

            <p className="  text-100   leading-6 text-muted-foreground sm:  text-200  ">
              مدیریت قالب و وضعیت ارسال خودکار پیامک رویدادها
            </p>
          </div>
        </div>

        <span className="hidden shrink-0 rounded-lg bg-muted px-3 py-1.5   text-100   text-muted-foreground sm:inline-flex">
          {remindersConfig.length.toLocaleString("fa-IR")} یادآور
        </span>
      </header>

      {isError ? (
        <Alert variant="destructive">
          <CircleAlert className="size-4" />

          <AlertDescription className="space-y-3">
            <p>دریافت تنظیمات یادآورها با خطا مواجه شد.</p>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => refetch()}
            >
              <RefreshCw className="ml-2 size-4" />
              تلاش مجدد
            </Button>
          </AlertDescription>
        </Alert>
      ) : isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {remindersConfig.map((reminder) => (
            <div
              key={reminder.type}
              className="space-y-4 rounded-xl border p-5"
              aria-hidden="true"
            >
              <div className="flex items-center gap-3">
                <div className="size-12 animate-pulse rounded-xl bg-muted" />

                <div className="flex-1 space-y-2">
                  <div className="h-4 w-24 animate-pulse rounded bg-muted" />
                  <div className="h-3 w-36 animate-pulse rounded bg-muted" />
                </div>
              </div>

              <div className="h-16 animate-pulse rounded-xl bg-muted" />
              <div className="h-9 animate-pulse rounded-lg bg-muted" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {remindersConfig.map((reminder) => (
            <ReminderCard
              key={reminder.type}
              reminder={reminder}
              setting={getSetting(reminder.type)}
              onSettings={() => setSelectedReminder(reminder)}
            />
          ))}
        </div>
      )}

      {selectedReminder && (
        <ReminderSettingsDialog
          open
          reminder={selectedReminder}
          setting={getSetting(selectedReminder.type)}
          onOpenChange={(open) => {
            if (!open) setSelectedReminder(null);
          }}
        />
      )}
    </section>
  );
}
