"use client";

import { Suspense } from "react";
import { MessageSquareText } from "lucide-react";

import PageSpinner from "@/components/PageSpinner";
import PageHeader from "@/components/PageHeader";

import SmsTemplatesTable from "@/features/sms-templates/components/SmsTemplatesTable";
import { CreateSmsTemplateDialog } from "@/features/sms-templates/components/CreateSmsTemplateDialog";

export default function SmsTemplatesPage() {
  return (
    <div dir="rtl" className="space-y-6 mt-5">
      <PageHeader
        title="مدیریت قالب‌های پیامکی"
        description="مشاهده و مدیریت قالب‌های پیامک سامانه"
        icon={MessageSquareText}
        action={<CreateSmsTemplateDialog />}
      />

      <Suspense fallback={<PageSpinner />}>
        <SmsTemplatesTable />
      </Suspense>
    </div>
  );
}
