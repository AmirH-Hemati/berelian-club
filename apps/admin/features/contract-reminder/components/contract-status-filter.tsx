"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui";

export type ContractExpiryFilter =
  "all" | "today" | "next7days" | "next30days" | "expired";

export const contractExpiryOptions = [
  {
    value: "all",
    label: "همه قراردادها",
  },
  {
    value: "today",
    label: "پایان قرارداد امروز",
  },
  {
    value: "next7days",
    label: "پایان تا ۷ روز آینده",
  },
  {
    value: "next30days",
    label: "پایان تا ۳۰ روز آینده",
  },
  {
    value: "expired",
    label: "قراردادهای منقضی‌شده",
  },
] as const;

export function ContractStatusFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentValue = searchParams.get("expiry") ?? "all";

  const handleChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (value === "all") {
      params.delete("expiry");
    } else {
      params.set("expiry", value);
    }

    params.set("page", "1");

    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <Select value={currentValue} onValueChange={handleChange}>
      <SelectTrigger className="h-10! w-full sm:w-[240px]">
        <SelectValue placeholder="وضعیت قرارداد" />
      </SelectTrigger>

      <SelectContent>
        {contractExpiryOptions.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
