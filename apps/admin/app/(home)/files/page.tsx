"use client";

import { Suspense } from "react";
import { Files } from "lucide-react";

import PageHeader from "@/components/PageHeader";
import PageSpinner from "@/components/PageSpinner";

import AddNewFile from "@/features/files/components/AddNewFile";
import FilesTable from "@/features/files/components/FilesTable";
import { SendFileToAllModal } from "@/features/files/components/SendFileToAllModal";

export default function Page() {
  return (
    <div className="mt-5 space-y-6">
      <PageHeader
        title="مدیریت فایل‌ها"
        description="مدیریت، بارگذاری و ارسال فایل‌های آموزشی و منابع کاربران"
        icon={Files}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <AddNewFile />
            <SendFileToAllModal />
          </div>
        }
      />

      <Suspense fallback={<PageSpinner />}>
        <FilesTable />
      </Suspense>
    </div>
  );
}
