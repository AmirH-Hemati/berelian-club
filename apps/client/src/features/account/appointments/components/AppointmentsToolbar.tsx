"use client";

import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@repo/ui";

import { useSearchParams } from "next/navigation";

import PageToolbar from "@/components/PageToolbar";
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
    <PageToolbar search={<SearchFilter placeholder="جستجو در مشاوره‌ها..." />}>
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
    </PageToolbar>
  );
}
