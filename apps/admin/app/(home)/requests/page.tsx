"use client";

import { Suspense } from "react";
import { ClipboardList } from "lucide-react";

import PageHeader from "@/components/PageHeader";
import PageSpinner from "@/components/PageSpinner";

import RequestsTable from "@/features/requests/components/RequestsTable";

export default function Page() {
  return (
    <div className="mt-5 space-y-6">
      <PageHeader
        title="مدیریت درخواست‌ها"
        description="مشاهده، بررسی و پیگیری درخواست‌های کاربران"
        icon={ClipboardList}
      />

      <Suspense fallback={<PageSpinner />}>
        <RequestsTable />
      </Suspense>
    </div>
  );
}
