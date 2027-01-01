"use client";

import { Card, Badge, cn } from "@repo/ui";

import { Activity, CalendarDays, UserRound } from "lucide-react";

import { formatDate } from "@/utils/helper";

import { UserInfo } from "@/features/users/components/UserInfo";

import { TemplateNameCell } from "./TemplateNameCell";
import { TemplateActions } from "./TemplateActions";

interface TemplateMobileCardProps {
  template: any;
}

export function TemplateMobileCard({ template }: TemplateMobileCardProps) {
  return (
    <Card
      dir="rtl"
      className="
        w-full gap-0 overflow-hidden rounded-xl
        border border-border/70 bg-card
        p-3.5 shadow-sm
        transition-colors duration-200
      "
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <TemplateNameCell template={template} />
        </div>

        <div className="shrink-0">
          <TemplateActions template={template} />
        </div>
      </div>

      {/* Template Information */}
      <div className="mt-3 space-y-3 border-t border-border/60 pt-3">
        {/* Status */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
            <Activity className="size-4 shrink-0" />

            <span>وضعیت قالب</span>
          </div>

          <Badge
            variant="secondary"
            className={cn(
              template.isActive
                ? "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400"
                : "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400",
            )}
          >
            {template.isActive ? "فعال" : "غیرفعال"}
          </Badge>
        </div>

        {/* Created At */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
            <CalendarDays className="size-4 shrink-0" />

            <span>تاریخ ایجاد</span>
          </div>

          <span className="text-sm font-medium tabular-nums text-foreground">
            {formatDate(template.createdAt)}
          </span>
        </div>
      </div>

      {/* Creator */}
      <div className="mt-3 flex items-center justify-between gap-3 border-t border-border/60 pt-3">
        <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
          <UserRound className="size-4 shrink-0" />

          <span>ایجادکننده</span>
        </div>

        <div className="min-w-0">
          <UserInfo user={template.createdBy} />
        </div>
      </div>
    </Card>
  );
}
