"use client";

import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@repo/ui";

import { useSearchParams } from "next/navigation";

import SearchFilter from "@/components/SearchFilter";
import { SortSelect } from "@/components/SortSelect";

import { useUpdateQueryParams } from "@/hooks/useUpdateQueryParams";

const statusMap = {
  pending: "در انتظار بررسی",
  approved: "تأیید شده",
  completed: "برگزار شده",
  rejected: "رد شده",
  cancelled: "لغو شده",
};

const sortItems = [
  {
    label: "جدیدترین",
    value: "-createdAt",
  },
  {
    label: "قدیمی‌ترین",
    value: "createdAt",
  },
];

export default function AppointmentsToolbar() {
  const searchParams = useSearchParams();
  const updateQueryParams = useUpdateQueryParams();

  const status = searchParams.get("status") || "all";

  const handleStatusChange = (value: string) => {
    updateQueryParams({
      status: value === "all" ? "" : value,
      page: "1",
    });
  };

  return (
    <div
      dir="rtl"
      className="
        flex w-full flex-col gap-3
        p-3
        md:flex-row md:items-center md:justify-between
        md:px-4 md:py-3
      "
    >
      {/* Search */}
      <div className="w-full md:max-w-sm">
        <SearchFilter placeholder="جستجو در مشاوره‌ها..." />
      </div>

      {/* Filters */}
      <div className="grid w-full grid-cols-2 gap-2 md:w-auto">
        {/* Sort */}
        <div className="min-w-0 [&>*]:w-full md:[&>*]:w-40">
          <SortSelect items={sortItems} defaultValue="-createdAt" />
        </div>

        {/* Status */}
        <Select value={status} onValueChange={handleStatusChange}>
          <SelectTrigger
            className="
              h-10! w-full rounded-lg
              border-border/70 bg-background
              text-200 text-foreground
              transition-colors
              hover:border-primary/30
              hover:bg-muted/30
              md:w-44
            "
          >
            <SelectValue placeholder="وضعیت جلسه" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="all">همه وضعیت‌ها</SelectItem>

            {Object.entries(statusMap).map(([key, label]) => (
              <SelectItem key={key} value={key}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
