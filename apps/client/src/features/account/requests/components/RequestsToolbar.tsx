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
  rejected: "رد شده",
  completed: "تکمیل شده",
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

export default function RequestsToolbar() {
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
        p-3 md:px-4
        lg:flex-row lg:items-center lg:justify-between
      "
    >
      {/* Search */}
      <div className="w-full min-w-0 lg:max-w-sm">
        <SearchFilter placeholder="جستجو در درخواست‌ها..." />
      </div>

      {/* Filters */}
      <div
        className="
          grid w-full grid-cols-2 gap-2
          sm:gap-3
          lg:flex lg:w-auto lg:shrink-0
        "
      >
        {/* Sort */}
        <div
          className="
            min-w-0
            [&>*]:w-full
            lg:[&>*]:w-36
          "
        >
          <SortSelect items={sortItems} defaultValue="-createdAt" />
        </div>

        {/* Status */}
        <Select value={status} onValueChange={handleStatusChange}>
          <SelectTrigger
            className="
              h-10! w-full min-w-0 rounded-lg
              border-border/70 bg-background
              text-200 text-foreground
              transition-colors
              hover:border-primary/30
              hover:bg-muted/30
              lg:w-44
            "
          >
            <SelectValue placeholder="وضعیت درخواست" />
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
