"use client";

import { DataTable } from "@/components/DataTable";
import PageToolbar from "@/components/PageToolbar";
import SearchFilter from "@/components/SearchFilter";
import { SortSelect } from "@/components/SortSelect";
import { QuickFilterSelect } from "@/components/QuickFilterSelect";

import FilterButton from "@/features/filters/components/FilterButton";
import { appointmentFiltersConfig } from "@/features/filters/config/filters.config";

import { useUser } from "@repo/auth";
import { Spinner } from "@repo/ui";

import { useAppointments } from "../hooks/useAppointments";
import { columns } from "./columns";
import { AppointmentMobileCard } from "./AppointmentMobileCard";

export default function AppointmentsTable() {
  const { appointments, pagination, isLoading, isError, refetch, error } =
    useAppointments();

  const { user, isLoading: userLoading } = useUser();

  return (
    <DataTable
      columns={columns}
      data={appointments ?? []}
      currentPage={pagination?.page ?? 1}
      totalPages={pagination?.totalPages ?? 1}
      limit={pagination?.limit ?? 10}
      isLoading={isLoading}
      isError={isError}
      onRetry={refetch}
      errorMessage={
        error?.response?.data?.message ||
        "دریافت اطلاعات جلسات مشاوره با خطا مواجه شد."
      }
      toolbar={
        <PageToolbar search={<SearchFilter />}>
          {userLoading ? (
            <Spinner />
          ) : user?._id ? (
            <QuickFilterSelect
              items={[
                {
                  label: "همه مشاوره‌ها",
                  value: "all",
                  filters: {},
                },
                {
                  label: "مشاوره‌های من",
                  value: "mine",
                  filters: {
                    consultant: user._id,
                  },
                },
              ]}
            />
          ) : null}

          <SortSelect
            defaultValue="-createdAt"
            items={[
              {
                label: "جدیدترین ثبت",
                value: "-createdAt",
              },
              {
                label: "قدیمی‌ترین ثبت",
                value: "createdAt",
              },
              {
                label: "برگزاری (جدید به قدیم)",
                value: "-appointmentDate",
              },
              {
                label: "برگزاری (قدیم به جدید)",
                value: "appointmentDate",
              },
            ]}
          />

          <FilterButton config={appointmentFiltersConfig} />
        </PageToolbar>
      }

      renderMobileCard={(appointment) => (
        <AppointmentMobileCard appointment={appointment} />
      )}
    />
  );
}
