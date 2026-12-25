"use client";

import { Suspense } from "react";
import { ClipboardCheck } from "lucide-react";

import PageHeader from "@/components/PageHeader";
import PageSpinner from "@/components/PageSpinner";

import FollowUpsTable from "@/features/followUps/components/FollowUpsTable";

export default function Page() {
  return (
    <div className="mt-5 space-y-6">
      <PageHeader
        title="مدیریت پیگیری‌ها"
        description="بررسی گزارش جلسات، پیگیری اقدامات و کنترل موعدهای سررسید"
        icon={ClipboardCheck}
      />

      <Suspense fallback={<PageSpinner />}>
        <FollowUpsTable />
      </Suspense>
    </div>
  );
}
