"use client";

import { DataTable } from "@/components/DataTable";
import PageToolbar from "@/components/PageToolbar";
import SearchFilter from "@/components/SearchFilter";
import { SortSelect } from "@/components/SortSelect";

import { useSmsCampaigns } from "../hooks/useSmsCampaigns";
import { columns } from "./columns";
import { CampaignMobileCard } from "./CampaignMobileCard";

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
      totalPages={pagination?.totalPages ?? 1}
      currentPage={pagination?.currentPage ?? 1}
      limit={pagination?.limit ?? 10}
      toolbar={
        <PageToolbar
          search={<SearchFilter placeholder="جستجوی کمپین پیامکی..." />}
        >
          <SortSelect
            defaultValue="-createdAt"
            items={[
              {
                label: "جدیدترین کمپین",
                value: "-createdAt",
              },
              {
                label: "قدیمی‌ترین کمپین",
                value: "createdAt",
              },
            ]}
          />
        </PageToolbar>
      }
      renderMobileCard={(item, options) => (
        <CampaignMobileCard
          campaign={item}
         
        />
      )}
    />
  );
}
