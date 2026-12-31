"use client";

import { Badge } from "@repo/ui";
import type { AppointmentType } from "@repo/schema";
import { PhoneCall, Video } from "lucide-react";

const APPOINTMENT_TYPES_MAP = {
  phone: {
    label: "تلفنی",
    icon: PhoneCall,
    className:
      "border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },
  online: {
    label: "آنلاین",
    icon: Video,
    className:
      "border-purple-500/20 bg-purple-500/10 text-purple-600 dark:text-purple-400",
  },
};

export function AppointmentTypeBadge({
  type,
}: {
  type: AppointmentType["type"];
}) {
  const config =
    APPOINTMENT_TYPES_MAP[type as keyof typeof APPOINTMENT_TYPES_MAP];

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
