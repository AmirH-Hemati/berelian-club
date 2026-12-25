"use client";

import {
  Settings2,
  MessageSquareText,
  CircleCheck,
  CircleMinus,
  CircleAlert,
} from "lucide-react";

import { Badge, Button, Card, CardContent, cn } from "@repo/ui";

import type { ReminderConfig } from "../config/reminders.config";

import type { ReminderTemplateSetting } from "../types/reminder.types";

type Props = {
  reminder: ReminderConfig;
  setting?: ReminderTemplateSetting;
  onSettings: () => void;
};

export function ReminderCard({ reminder, setting, onSettings }: Props) {
  const Icon = reminder.icon;

  const template =
    setting?.smsTemplate && typeof setting.smsTemplate !== "string"
      ? setting.smsTemplate
      : null;

  const isConfigured = !!setting?.smsTemplate;

  const isActive = isConfigured && !!setting?.isActive && !!template?.isActive;

  return (
    <Card
      dir="rtl"
      className="
        h-full overflow-hidden
        transition-all duration-200
        hover:border-primary/30
        hover:shadow-sm
      "
    >
      <CardContent className="flex h-full flex-col gap-4 p-5">
        {/* Header */}
        <div className="flex items-start gap-3">
          <div
            className={cn(
              "flex size-12 shrink-0 items-center justify-center rounded-xl",
              reminder.background,
              reminder.color,
            )}
          >
            <Icon className="size-6" />
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <h3 className="font-bold text-foreground">{reminder.label}</h3>

            <p className="  text-100   leading-6 text-muted-foreground">
              {reminder.description}
            </p>
          </div>
        </div>

        {/* Status */}
        <div className="flex items-center justify-between">
          <span className="  text-100   text-muted-foreground">
            وضعیت ارسال
          </span>

          {!isConfigured ? (
            <Badge variant="outline" className="gap-1">
              <CircleAlert className="size-3" />
              تنظیم نشده
            </Badge>
          ) : isActive ? (
            <Badge
              variant="outline"
              className="
                gap-1 border-emerald-200
                bg-emerald-50 text-emerald-700
                dark:border-emerald-900
                dark:bg-emerald-950/40
                dark:text-emerald-400
              "
            >
              <CircleCheck className="size-3" />
              فعال
            </Badge>
          ) : (
            <Badge variant="secondary" className="gap-1">
              <CircleMinus className="size-3" />
              غیرفعال
            </Badge>
          )}
        </div>

        {/* Selected template */}
        <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-3">
          <MessageSquareText className="size-5 shrink-0 text-muted-foreground" />

          <div className="min-w-0 space-y-1">
            <p className="  text-100   text-muted-foreground">قالب پیامک</p>

            <p className="truncate   text-200   font-medium">
              {template?.name ??
                (isConfigured ? "قالب انتخاب‌شده" : "انتخاب نشده")}
            </p>
          </div>
        </div>

        <div className="mt-auto">
          <Button
            type="button"
            variant="outline"
            className="w-full gap-2"
            onClick={onSettings}
          >
            <Settings2 className="size-4" />
            تنظیمات یادآور
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
