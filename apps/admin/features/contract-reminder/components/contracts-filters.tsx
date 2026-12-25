"use client";

import {
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Button,
} from "@repo/ui";

import { Search, X } from "lucide-react";

import type { ContractFilters, ExpiryStatus } from "../types/contract.types";

interface Props {
  filters: ContractFilters;

  onChange: (filters: ContractFilters) => void;
}

export function ContractsFilters({ filters, onChange }: Props) {
  const updateFilter = (value: Partial<ContractFilters>) => {
    onChange({
      ...filters,
      ...value,
      page: 1,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-56">
          <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />

          <Input
            className="pr-9"
            placeholder="جستجوی قرارداد..."
            value={filters.search ?? ""}
            onChange={(e) =>
              updateFilter({
                search: e.target.value,
              })
            }
          />
        </div>

        <Select
          value={filters.expiryStatus ?? "all"}
          onValueChange={(value) =>
            updateFilter({
              expiryStatus: value as ExpiryStatus,
              days: 7,
              from: undefined,
              to: undefined,
            })
          }
        >
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="all">همه قراردادها</SelectItem>

            <SelectItem value="expired">پایان‌یافته</SelectItem>

            <SelectItem value="expiring">رو به اتمام</SelectItem>

            <SelectItem value="custom">بازه دلخواه</SelectItem>
          </SelectContent>
        </Select>

        <Button
          variant="outline"
          onClick={() =>
            onChange({
              expiryStatus: "all",
              page: 1,
              limit: 20,
            })
          }
        >
          <X className="ml-2 h-4 w-4" />
          پاک کردن فیلتر
        </Button>
      </div>

      {filters.expiryStatus === "expiring" && (
        <Select
          value={String(filters.days ?? 7)}
          onValueChange={(value) =>
            updateFilter({
              days: Number(value),
            })
          }
        >
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="0">امروز</SelectItem>

            <SelectItem value="3">۳ روز آینده</SelectItem>

            <SelectItem value="7">۷ روز آینده</SelectItem>

            <SelectItem value="30">۳۰ روز آینده</SelectItem>
          </SelectContent>
        </Select>
      )}

      {filters.expiryStatus === "custom" && (
        <div className="flex gap-3">
          <Input
            type="date"
            value={filters.from ?? ""}
            onChange={(e) =>
              updateFilter({
                from: e.target.value,
              })
            }
          />

          <Input
            type="date"
            value={filters.to ?? ""}
            onChange={(e) =>
              updateFilter({
                to: e.target.value,
              })
            }
          />
        </div>
      )}
    </div>
  );
}
