"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  cn,
} from "@repo/ui";

import type { ReminderConfig } from "../config/reminders.config";
import type { ReminderTemplateSetting } from "../types/reminder.types";

import ReminderTemplateSettingForm from "./ReminderTemplateSettingForm";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reminder: ReminderConfig;
  setting?: ReminderTemplateSetting;
};

export function ReminderSettingsDialog({
  open,
  onOpenChange,
  reminder,
  setting,
}: Props) {
  const Icon = reminder.icon;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        dir="rtl"
        className="max-h-[90vh] w-[calc(100%-2rem)] max-w-6xl! gap-0 overflow-y-auto p-0"
      >
        <DialogHeader className="border-b px-4 py-5 text-right sm:px-6">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "flex size-12 shrink-0 items-center justify-center rounded-xl",
                reminder.background,
                reminder.color,
              )}
            >
              <Icon className="size-6" />
            </div>

            <div className="space-y-1">
              <DialogTitle className="text-base">
                تنظیمات {reminder.label}
              </DialogTitle>

              <DialogDescription className="  text-100   leading-6">
                قالب پیامک و وضعیت ارسال خودکار این رویداد را تنظیم کنید.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="p-4 sm:p-6">
          {open && (
            <ReminderTemplateSettingForm
              key={reminder.type}
              reminder={reminder}
              setting={setting}
              onSaved={() => onOpenChange(false)}
              onCancel={() => onOpenChange(false)}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
