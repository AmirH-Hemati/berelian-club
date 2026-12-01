"use client";

import { DataTable } from "@/components/DataTable";
import { useSmsTemplates } from "../hooks/useSmsTemplates";
import { columns } from "./columns";

export default function SmsTemplatesTable() {
  const {
    data: templates,
    isLoading,
    isError,
    refetch,
    error,
  } = useSmsTemplates();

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
    />
  );
}
