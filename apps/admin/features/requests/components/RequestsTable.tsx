"use client";

import { DataTable } from "@/components/DataTable";
import PageToolbar from "@/components/PageToolbar";
import SearchFilter from "@/components/SearchFilter";

import FilterButton from "@/features/filters/components/FilterButton";
import { requestFiltersConfig } from "@/features/filters/config/filters.config";

import { useRequests } from "../hooks/useRequests";
import { columns } from "./columns";
import { SortSelect } from "@/components/SortSelect";
import { QuickFilterSelect } from "@/components/QuickFilterSelect";
import { useUser } from "@repo/auth";
import { Spinner } from "@repo/ui";
import { RequestMobileCard } from "./RequestMobileCard";

export default function RequestsTable() {
  const { requests, pagination, isLoading, isError, refetch, error } =
    useRequests();
  const { user, isLoading: userLoading } = useUser();

  // const { investors, isLoading: investorsLoading } = useGetInvestors();
  // const { receptions, isLoading: receptionsLoading } = useGetReceptions();

  // const filterOptions = {
  //   investor: {
  //     options: (investors ?? []).map((user) => ({
  //       label: `${user.firstName} ${user.lastName}`,
  //       value: user._id,
  //       description: user.phoneNumber,
  //     })),
  //     isLoading: investorsLoading,
  //   },

  //   assignedTo: {
  //     options: (receptions ?? []).map((user) => ({
  //       label: `${user.firstName} ${user.lastName}`,
  //       value: user._id,
  //       description: user.phoneNumber,
  //     })),
  //     isLoading: receptionsLoading,
  //   },
  // };
  //  filterOptions={filterOptions}

  return (
    <DataTable
      columns={columns}
      data={requests ?? []}
      currentPage={pagination?.page ?? 1}
      totalPages={pagination?.totalPages ?? 1}
      limit={pagination?.limit ?? 10}
      isLoading={isLoading}
      isError={isError}
      onRetry={refetch}
      errorMessage={
        error?.response?.data?.message || "دریافت درخواست‌ها با خطا مواجه شد."
      }
      toolbar={
        <PageToolbar search={<SearchFilter />}>
          {userLoading ? (
            <Spinner />
          ) : user?._id ? (
            <QuickFilterSelect
              items={[
                {
                  label: "همه درخواست‌ها",
                  value: "all",
                  filters: {},
                },
                {
                  label: "درخواست‌های من",
                  value: "mine",
                  filters: {
                    assignedTo: user._id,
                  },
                },
              ]}
            />
          ) : null}

          <SortSelect
            defaultValue="-createdAt"
            items={[
              { label: "جدیدترین درخواست", value: "-createdAt" },
              { label: "قدیمی‌ترین درخواست", value: "createdAt" },
            ]}
          />

          <FilterButton config={requestFiltersConfig} />
        </PageToolbar>
      }
      renderMobileCard={(request) => <RequestMobileCard request={request} />}
    />
  );
}
