"use client";

import { ListFilter } from "lucide-react";

import { DataTable } from "@/components/DataTable";
import PageToolbar from "@/components/PageToolbar";
import SearchFilter from "@/components/SearchFilter";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui";

import { useSmsTemplates } from "../hooks/useSmsTemplates";
import { columns } from "./columns";
import { SortSelect } from "@/components/SortSelect";

export default function SmsTemplatesTable() {
  const { templates, pagination, isLoading, isError, refetch, error } =
    useSmsTemplates();

  return (
    <DataTable
      columns={columns}
      data={templates ?? []}
      isLoading={isLoading}
      isError={isError}
      onRetry={refetch}
      errorMessage={
        (error as any)?.response?.data?.message ||
        "دریافت قالب‌های پیامکی با خطا مواجه شد."
      }
      currentPage={pagination?.page ?? 1}
      totalPages={pagination?.totalPages ?? 1}
      limit={pagination?.limit ?? 10}
      toolbar={
        <PageToolbar
          search={<SearchFilter placeholder="جستجوی قالب پیامکی..." />}
        >
          <SortSelect
            defaultValue="-createdAt"
            items={[
              {
                label: "جدیدترین قالب",
                value: "-createdAt",
              },
              {
                label: "قدیمی‌ترین قالب",
                value: "createdAt",
              },
              {
                label: "نام (الف تا ی)",
                value: "name",
              },
              {
                label: "نام (ی تا الف)",
                value: "-name",
              },
            ]}
          />
        </PageToolbar>
      }
    />
  );
}
