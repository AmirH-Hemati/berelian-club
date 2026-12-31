"use client";

import { FolderDown, Files } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import ReceivedFilesList from "@/features/files/components/ReceivedFilesList ";


export default function ReceivedFilesPage() {
  return (
    <div className=" space-y-6 p-4 sm:p-6">
      <PageHeader
        title="فایل‌های دریافتی"
        description="مدیریت و دانلود فایل‌هایی که کاربران برای شما ارسال کرده‌اند."
        icon={FolderDown}
      />

      <ReceivedFilesList />
    </div>
  );
}
