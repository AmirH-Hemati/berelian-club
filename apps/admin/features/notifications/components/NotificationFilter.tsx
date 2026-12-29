"use client";

import { Bell } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui";

import { useSearchParams } from "next/navigation";
import { useUpdateQueryParams } from "@/hooks/useUpdateQueryParams";

const notificationFilters = [
  { label: "همه اعلان‌ها", value: "all" },
  { label: "خوانده‌نشده", value: "unread" },
  { label: "خوانده‌شده", value: "read" },
];

export function NotificationFilter() {
  const searchParams = useSearchParams();
  const updateQueryParams = useUpdateQueryParams();

  const status = searchParams.get("status") || "all";

  const handleChange = (value: string) => {
    updateQueryParams({
      status: value === "all" ? null : value,
      page: 1,
    });
  };

  return (
    <Select value={status} onValueChange={handleChange}>
      <SelectTrigger className="h-10! w-44 gap-2">
        <Bell className="size-4 shrink-0 text-muted-foreground" />
        <SelectValue placeholder="فیلتر اعلان‌ها" />
      </SelectTrigger>

      <SelectContent>
        {notificationFilters.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
