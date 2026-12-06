"use client";

import { useState } from "react";
import type { ComponentType } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Settings2,
} from "lucide-react";

import { Badge, Card, CardContent, cn } from "@repo/ui";
import { BirthdayReminderDialog } from "./BirthdayReminderDialog";

type ReminderDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

type Props = {
  reminder: {
    type: string;
    label: string;
    description: string;
    icon: ComponentType<{ className?: string }>;
    enabled: boolean;
  };
  isConfigured?: boolean;
  isLoading?: boolean;
};

const reminderDialogs: Record<
  string,
  ComponentType<ReminderDialogProps>
> = {
  birthday: BirthdayReminderDialog,
};

export function ReminderCard({
  reminder,
  isConfigured,
  isLoading,
}: Props) {
  const [open, setOpen] = useState(false);

  const Icon = reminder.icon;
  const isDisabled = !reminder.enabled;
  const DialogComponent = reminderDialogs[reminder.type];

  const statusBadge = (() => {
    if (isDisabled) {
      return (
        <Badge variant="outline" className="gap-1 text-[10px]">
          <Clock className="size-3" />
          به‌زودی
        </Badge>
      );
    }

    if (isLoading) {
      return (
        <Badge variant="outline" className="gap-1 text-[10px]">
          <span className="size-2 animate-pulse rounded-full bg-muted-foreground/50" />
          در حال بررسی
        </Badge>
      );
    }

    if (isConfigured) {
      return (
        <Badge
          variant="outline"
          className="gap-1 border-emerald-200 bg-emerald-50 text-[10px] text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-400"
        >
          <CheckCircle2 className="size-3" />
          تنظیم شده
        </Badge>
      );
    }

    return (
      <Badge
        variant="outline"
        className="gap-1 border-amber-200 bg-amber-50 text-[10px] text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-400"
      >
        <Settings2 className="size-3" />
        تنظیم نشده
      </Badge>
    );
  })();

  const card = (
    <Card
      className={cn(
        "h-full transition-all duration-200 bg-muted",
        isDisabled
          ? "cursor-not-allowed opacity-60"
          : "group-hover:border-primary/40 group-hover:shadow-sm",
      )}
    >
      <CardContent className="flex items-center gap-3 p-3.5">
        <div
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl",
            isDisabled
              ? "bg-muted text-muted-foreground"
              : "bg-primary/10 text-primary",
          )}
        >
          <Icon className="size-5" />
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-foreground">
              {reminder.label}
            </h3>
            {statusBadge}
          </div>

          <p className="line-clamp-1 text-xs text-muted-foreground">
            {reminder.description}
          </p>
        </div>

        {!isDisabled && DialogComponent && (
          <ArrowLeft className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-x-1 group-hover:text-primary" />
        )}
      </CardContent>
    </Card>
  );

  if (isDisabled || !DialogComponent) {
    return <div>{card}</div>;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group block h-full w-full text-right"
        aria-label={`تنظیمات ${reminder.label}`}
      >
        {card}
      </button>

      <DialogComponent open={open} onOpenChange={setOpen} />
    </>
  );
}
