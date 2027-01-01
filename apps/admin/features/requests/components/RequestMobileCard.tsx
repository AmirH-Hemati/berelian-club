"use client";

import type { RequestType } from "@repo/schema";

import { Card, Checkbox, StatusBadge, cn } from "@repo/ui";

import {
  CalendarDays,
  ClipboardList,
  UserRoundCheck,
  Activity,
} from "lucide-react";

import { formatDate } from "@/utils/helper";

import { UserInfo } from "../../users/components/UserInfo";

import { RequestActions } from "./RequestActions";
import { ReceptionInfo } from "./ReceptionInfo";

import Typebadge from "./Typebadge";

interface RequestMobileCardProps {
  request: RequestType;
  isSelected?: boolean;
  onSelectionChange?: (selected: boolean) => void;
}

export function RequestMobileCard({
  request,
  isSelected = false,
  onSelectionChange,
}: RequestMobileCardProps) {
  return (
    <Card
      dir="rtl"
      data-state={isSelected ? "selected" : undefined}
      className={cn(
        "w-full gap-0 overflow-hidden",
        "rounded-xl border border-border/70",
        "bg-card p-3.5 shadow-sm",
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
              aria-label="انتخاب درخواست"
              className="shrink-0"
            />
          )}

          <UserInfo user={request.investor} />
        </div>

        <div className="shrink-0">
          <RequestActions request={request} />
        </div>
      </div>

      {/* Request Information */}
      <div className="mt-3 space-y-3 border-t border-border/60 pt-3">
        {/* Request Type */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <ClipboardList className="size-4 shrink-0" />

            <span>نوع درخواست</span>
          </div>

          <Typebadge type={request.type} />
        </div>

        {/* Request Status */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Activity className="size-4 shrink-0" />

            <span>وضعیت درخواست</span>
          </div>

          <StatusBadge status={request.status} />
        </div>

        {/* Created At */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <CalendarDays className="size-4 shrink-0" />

            <span>تاریخ ثبت</span>
          </div>

          <span className="text-sm font-medium tabular-nums text-foreground">
            {formatDate(request.createdAt)}
          </span>
        </div>
      </div>

      {/* Assigned To */}
      <div className="mt-3 flex items-center justify-between gap-3 border-t border-border/60 pt-3">
        <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
          <UserRoundCheck className="size-4 shrink-0" />

          <span>مسئول پیگیری</span>
        </div>

        <div className="min-w-0">
          <ReceptionInfo user={request.assignedTo} />
        </div>
      </div>
    </Card>
  );
}
