"use client";

import { useSearchParams } from "next/navigation";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui";

import { ListFilter } from "lucide-react";

import { useUpdateQueryParams } from "@/hooks/useUpdateQueryParams";

type QuickFilterItem = {
  label: string;
  value: string;
  filters: Record<string, string>;
};

type QuickFilterSelectProps = {
  items: QuickFilterItem[];
  defaultValue?: string;
  placeholder?: string;
  pageParam?: string;
};

export function QuickFilterSelect({
  items,
  defaultValue,
  placeholder = "انتخاب فیلتر",
  pageParam = "page",
}: QuickFilterSelectProps) {
  const searchParams = useSearchParams();
  const updateQueryParams = useUpdateQueryParams();

  const filterKeys = Array.from(
    new Set(items.flatMap((item) => Object.keys(item.filters))),
  );

  const activeItem = items.find((item) =>
    filterKeys.every((key) => {
      const currentValue = searchParams.get(key);
      const expectedValue = item.filters[key] ?? null;

      return currentValue === expectedValue;
    }),
  );

  const selectedValue = activeItem?.value ?? defaultValue ?? "";

  const handleChange = (value: string) => {
    const selectedItem = items.find((item) => item.value === value);

    if (!selectedItem) return;

    const clearedFilters = Object.fromEntries(
      filterKeys.map((key) => [key, ""]),
    );

    updateQueryParams({
      ...clearedFilters,
      ...selectedItem.filters,
      [pageParam]: 1,
    });
  };

  return (
    <Select value={selectedValue} onValueChange={handleChange}>
      <SelectTrigger className="h-10! w-48 gap-2">
        <ListFilter className="size-4 shrink-0 text-muted-foreground" />

        <SelectValue placeholder={placeholder} />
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
