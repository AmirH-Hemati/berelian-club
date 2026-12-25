"use client";

import { Suspense } from "react";
import { CalendarDays } from "lucide-react";

import PageHeader from "@/components/PageHeader";
import PageSpinner from "@/components/PageSpinner";

import AppointmentsTable from "@/features/appointments/components/AppointmentsTable";

export default function Page() {
  return (
    <div className="mt-5 space-y-6">
      <PageHeader
        title="مدیریت جلسات مشاوره"
        description="مشاهده، بررسی و مدیریت درخواست‌های رزرو مشاوره"
        icon={CalendarDays}
      />

      <Suspense fallback={<PageSpinner />}>
        <AppointmentsTable />
      </Suspense>
    </div>
  );
}
