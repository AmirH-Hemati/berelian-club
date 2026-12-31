"use client";

import { Badge } from "@repo/ui";
import type { UserType } from "@repo/schema";
import type { LucideIcon } from "lucide-react";

import {
  ShieldCheck,
  TrendingUp,
  Headset,
  BriefcaseBusiness,
} from "lucide-react";

interface RoleConfig {
  label: string;
  icon: LucideIcon;
  className: string;
}

const ROLE_CONFIG: Record<UserType["role"], RoleConfig> = {
  admin: {
    label: "مدیر سیستم",
    icon: ShieldCheck,
    className: "border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400",
  },
  investor: {
    label: "سرمایه‌گذار",
    icon: TrendingUp,
    className:
      "border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },
  reception: {
    label: "پذیرش",
    icon: Headset,
    className:
      "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  consultant: {
    label: "مشاور",
    icon: BriefcaseBusiness,
    className:
      "border-purple-500/20 bg-purple-500/10 text-purple-600 dark:text-purple-400",
  },
};

export function UserRoleBadge({ role }: { role: UserType["role"] }) {
  const config = ROLE_CONFIG[role];

  if (!config) {
    return <Badge variant="secondary">نامشخص</Badge>;
  }

  const Icon = config.icon;

  return (
    <Badge
      variant="outline"
      className={`gap-1.5 whitespace-nowrap font-medium ${config.className}`}
    >
      <Icon className="size-3.5" />
      {config.label}
    </Badge>
  );
}
