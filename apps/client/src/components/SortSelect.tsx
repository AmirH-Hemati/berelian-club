"use client";

import { ArrowDownUp } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui";

import { useSearchParams } from "next/navigation";
import { useUpdateQueryParams } from "../hooks/useUpdateQueryParams";

type SortItem = {
  label: string;
  value: string;
};

type SortSelectProps = {
  items: SortItem[];
  defaultValue?: string;
};

export function SortSelect({
  items,
  defaultValue = "-createdAt",
}: SortSelectProps) {
  const searchParams = useSearchParams();
  const updateQueryParams = useUpdateQueryParams();

  const sort = searchParams.get("sort") || defaultValue;

  const handleSortChange = (value: string) => {
    updateQueryParams({
      sort: value,
      page: 1,
    });
  };

  return (
    <Select value={sort} onValueChange={handleSortChange}>
      <SelectTrigger
        className="
  h-10! w-full rounded-lg
  border-border/70 bg-background
  text-200 text-foreground
  transition-colors
  hover:border-primary/30
  hover:bg-muted/30
"
      >
        <ArrowDownUp className="size-4 shrink-0 text-muted-foreground" />
        <SelectValue placeholder="مرتب‌سازی" />
      </SelectTrigger>

      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
