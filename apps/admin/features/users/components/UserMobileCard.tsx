"use client";

import type { UserType } from "@repo/schema";

import { Card, Checkbox, cn } from "@repo/ui";

import { Mail, Phone, ShieldCheck } from "lucide-react";

import { UserInfo } from "./UserInfo";
import { UserRoleBadge } from "./UserRoleBadge";
import { UserActions } from "./UserActions";

interface UserMobileCardProps {
  user: UserType;
  isSelected?: boolean;
  onSelectionChange?: (selected: boolean) => void;
}

export function UserMobileCard({
  user,
  isSelected = false,
  onSelectionChange,
}: UserMobileCardProps) {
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
              aria-label={`انتخاب کاربر ${user.firstName ?? ""}`}
              className="shrink-0"
            />
          )}

          <UserInfo user={user} />
        </div>

        <div className="shrink-0">
          <UserActions user={user} />
        </div>
      </div>

      {/* User Information */}
      <div className="mt-3 space-y-3 border-t border-border/60 pt-3">
        {/* Email */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
            <Mail className="size-4 shrink-0" />

            <span>ایمیل</span>
          </div>

          <span
            dir="ltr"
            title={user.email || ""}
            className="min-w-0 truncate text-sm font-medium text-foreground"
          >
            {user.email || "ثبت نشده"}
          </span>
        </div>

        {/* Phone */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
            <Phone className="size-4 shrink-0" />

            <span>شماره موبایل</span>
          </div>

          <span
            dir="ltr"
            className="text-sm font-medium tabular-nums text-foreground"
          >
            {user.phoneNumber || "ثبت نشده"}
          </span>
        </div>

        {/* Role */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 shrink-0" />

            <span>نقش کاربر</span>
          </div>

          <UserRoleBadge role={user.role} />
        </div>
      </div>
    </Card>
  );
}
