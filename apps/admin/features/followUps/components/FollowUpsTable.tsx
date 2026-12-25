"use client";

import { DataTable } from "@/components/DataTable";
import PageToolbar from "@/components/PageToolbar";
import SearchFilter from "@/components/SearchFilter";
import { SortSelect } from "@/components/SortSelect";
import { QuickFilterSelect } from "@/components/QuickFilterSelect";

import { useUser } from "@repo/auth";
import { Spinner } from "@repo/ui";

import FilterButton from "@/features/filters/components/FilterButton";
import { followupFiltersConfig } from "@/features/filters/config/filters.config";

import { useFollowUps } from "../hooks/useFollowUps";
import { columns } from "./columns";

export default function FollowUpsTable() {
  const { user, isLoading: userLoading } = useUser();

  const { followUps, pagination, isLoading, isError, refetch, error } =
    useFollowUps();

  return (
    <DataTable
      columns={columns}
      data={followUps ?? []}
      currentPage={pagination?.page ?? 1}
      totalPages={pagination?.totalPages ?? 1}
      limit={pagination?.limit ?? 10}
      isLoading={isLoading}
      isError={isError}
      onRetry={refetch}
      errorMessage={
        error?.response?.data?.message || "دریافت پیگیری‌ها با خطا مواجه شد."
      }

      toolbar={
        <PageToolbar search={<SearchFilter />}>
          {userLoading ? (
            <Spinner />
          ) : (
            user?._id && (
              <QuickFilterSelect
                items={[
                  {
                    label: "همه پیگیری‌ها",
                    value: "all",
                    filters: {},
                  },
                  {
                    label: "پیگیری‌های من",
                    value: "mine",
                    filters: {
                      consultant: user._id,
                    },
                  },
                ]}
              />
            )
          )}
          <SortSelect
            items={[
              { label: "جدیدترین پیگیری", value: "-createdAt" },
              { label: "قدیمی‌ترین پیگیری", value: "createdAt" },
              { label: "جدیدترین موعد پیگیری", value: "-dueDate" },
              { label: "قدیمی‌ترین موعد پیگیری", value: "dueDate" },
            ]}
          />

          <FilterButton config={followupFiltersConfig} />
        </PageToolbar>
      }
    />
  );
}
