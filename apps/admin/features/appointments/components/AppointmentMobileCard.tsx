"use client";

import type { AppointmentType } from "@repo/schema";

import { Card, Checkbox, StatusBadge, cn } from "@repo/ui";

import { CalendarDays, Clock3, UserRound, Video, Activity } from "lucide-react";

import { formatDate } from "@/utils/helper";

import { UserInfo } from "../../users/components/UserInfo";
import { ReceptionInfo } from "../../requests/components/ReceptionInfo";

import { AppointmentActions } from "./AppointmentActions";
import { AppointmentTypeBadge } from "./AppointmentTypeBadge";

interface AppointmentMobileCardProps {
  appointment: AppointmentType;
  isSelected?: boolean;
  onSelectionChange?: (selected: boolean) => void;
}

export function AppointmentMobileCard({
  appointment,
  isSelected = false,
  onSelectionChange,
}: AppointmentMobileCardProps) {
  return (
    <Card
      dir="rtl"
      data-state={isSelected ? "selected" : undefined}
      className={cn(
        "w-full gap-0 overflow-hidden rounded-xl",
        "border border-border/70 bg-card p-3.5 shadow-sm",
        "transition-colors duration-200",

        "data-[state=selected]:border-primary/50",
        "data-[state=selected]:bg-primary/5",
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          {onSelectionChange && (
            <Checkbox
              checked={isSelected}
              onCheckedChange={(checked) => onSelectionChange(checked === true)}
              aria-label="انتخاب مشاوره"
              className="shrink-0"
            />
          )}

          <UserInfo user={appointment.investor} />
        </div>

        <div className="shrink-0">
          <AppointmentActions appointment={appointment} />
        </div>
      </div>

      {/* Appointment Information */}
      <div className="mt-3 space-y-3 border-t border-border/60 pt-3">
        {/* Type */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Video className="size-4 shrink-0" />

            <span>نوع مشاوره</span>
          </div>

          <AppointmentTypeBadge type={appointment.type} />
        </div>

        {/* Status */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Activity className="size-4 shrink-0" />

            <span>وضعیت مشاوره</span>
          </div>

          <StatusBadge status={appointment.status} />
        </div>

        {/* Date */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <CalendarDays className="size-4 shrink-0" />

            <span>تاریخ مشاوره</span>
          </div>

          <span className="text-sm font-medium tabular-nums text-foreground">
            {formatDate(appointment.appointmentDate)}
          </span>
        </div>

        {/* Time */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock3 className="size-4 shrink-0" />

            <span>ساعت مشاوره</span>
          </div>

          <span className="text-sm font-medium tabular-nums text-foreground">
            {appointment.startAt} تا {appointment.endAt}
          </span>
        </div>
      </div>

      {/* Consultant */}
      <div className="mt-3 flex items-center justify-between gap-3 border-t border-border/60 pt-3">
        <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
          <UserRound className="size-4 shrink-0" />

          <span>مشاور جلسه</span>
        </div>

        <div className="min-w-0">
          <ReceptionInfo user={appointment.consultant} label="مشاور جلسه" />
        </div>
      </div>
    </Card>
  );
}
