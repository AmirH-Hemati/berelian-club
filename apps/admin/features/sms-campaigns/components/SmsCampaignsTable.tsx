"use client";

import { DataTable } from "@/components/DataTable";
import { useSmsCampaigns } from "../hooks/useSmsCampaigns";
import { columns } from "./columns";

export default function SmsCampaignsTable() {
  const { campaigns, isLoading, isError, refetch, error, pagination } =
    useSmsCampaigns();

  return (
    <DataTable
      columns={columns}
      data={campaigns ?? []}
      isLoading={isLoading}
      isError={isError}
      onRetry={refetch}
      errorMessage={
        (error as any)?.response?.data?.message ||
        "دریافت کمپین‌های پیامکی با خطا مواجه شد."
      }
      totalPages={pagination?.totalPages}
      currentPage={pagination?.currentPage}
      limit={pagination?.limit}
    />
  );
}
