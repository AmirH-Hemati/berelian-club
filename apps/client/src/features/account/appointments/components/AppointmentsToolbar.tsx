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
    <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:items-center lg:justify-between">
      {/* Search */}
      <div className="w-full lg:max-w-sm">
        <SearchFilter placeholder="جستجو در مشاوره‌ها..." />
      </div>

      {/* Filters */}
      <div className="grid grid-cols-2 items-center gap-2 sm:flex">
        {/* Sort */}
        <SortSelect items={sortItems} defaultValue="-createdAt" />

        {/* Status */}
        <Select value={status} onValueChange={handleStatusChange}>
          <SelectTrigger className="h-10! w-full sm:w-44">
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
