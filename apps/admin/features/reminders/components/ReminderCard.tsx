"use client";

import { useState } from "react";
import { ArrowLeft, CheckCircle2, Clock, Settings2 } from "lucide-react";
import { Badge, Card, CardContent, cn } from "@repo/ui";
import { BirthdayReminderDialog } from "./BirthdayReminderDialog";


type Props = {
  reminder: any;
  isConfigured?: boolean;
  isLoading?: boolean;
};

/* -------------------------------------------------------------------------- */
/*                      map: reminder type -> dialog component                */
/* -------------------------------------------------------------------------- */

const reminderDialogs: Record<
  string,
  React.ComponentType<{ open: boolean; onOpenChange: (open: boolean) => void }>
> = {
  birthday: BirthdayReminderDialog,
  // "contract-expiry": ContractExpiryReminderDialog,
  // "contract-start": ContractStartReminderDialog,
};

/* -------------------------------------------------------------------------- */
/*                                  Card                                      */
/* -------------------------------------------------------------------------- */

export function ReminderCard({ reminder, isConfigured, isLoading }: Props) {
  const [open, setOpen] = useState(false);

  const Icon = reminder.icon;
  const isDisabled = !reminder.enabled;
  const DialogComponent = reminderDialogs[reminder.type];

  const statusBadge = (() => {
    if (isDisabled) {
      return (
        <Badge variant="outline" className="gap-1 text-[10px]">
          <Clock className="size-3 text-muted-foreground" />
          به زودی
        </Badge>
      );
    }

    if (isLoading) {
      return (
        <Badge variant="outline" className="gap-1 text-[10px]">
          <span className="size-2 animate-pulse rounded-full bg-muted-foreground/40" />
          در حال بررسی
        </Badge>
      );
    }

    if (isConfigured) {
      return (
        <Badge
          variant="outline"
          className="gap-1 border-emerald-200 bg-emerald-50 text-[10px] text-emerald-700"
        >
          <CheckCircle2 className="size-3" />
          تنظیم شده
        </Badge>
      );
    }

    return (
      <Badge
        variant="outline"
        className="gap-1 border-amber-200 bg-amber-50 text-[10px] text-amber-700"
      >
        <Settings2 className="size-3" />
        تنظیم نشده
      </Badge>
    );
  })();

  const card = (
    <Card
      className={cn(
        "group h-full transition-all",
        isDisabled
          ? "opacity-60 cursor-not-allowed"
          : "hover:border-primary/40 hover:shadow-md cursor-pointer",
      )}
    >
      <CardContent className="flex h-full flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-2">
          <div
            className={cn(
              "flex size-10 items-center justify-center rounded-xl",
              isDisabled
                ? "bg-muted text-muted-foreground"
                : "bg-primary/10 text-primary",
            )}
          >
            <Icon className="size-5" />
          </div>
          {statusBadge}
        </div>

        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-foreground">
            {reminder.label}
          </h3>
          <p className="text-xs leading-5 text-muted-foreground">
            {reminder.description}
          </p>
        </div>

        {!isDisabled && (
          <div className="mt-auto flex items-center gap-1 text-xs font-medium text-primary">
            تنظیمات
            <ArrowLeft className="size-3 transition-transform group-hover:-translate-x-0.5" />
          </div>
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
        className="block h-full w-full text-right"
      >
        {card}
      </button>

      <DialogComponent open={open} onOpenChange={setOpen} />
    </>
  );
}
