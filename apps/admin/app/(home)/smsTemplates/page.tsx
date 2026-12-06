"use client";

import PageSpinner from "@/components/PageSpinner";
import { MessageSquareText } from "lucide-react";
import { Suspense } from "react";
import SmsTemplatesTable from "@/features/sms-templates/components/SmsTemplatesTable";
import { CreateSmsTemplateDialog } from "@/features/sms-templates/components/CreateSmsTemplateDialog";

export default function SmsTemplatesPage() {
  return (
    <div className="mt-5 space-y-5">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <MessageSquareText className="size-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-foreground">
              مدیریت قالب‌های پیامکی
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              مشاهده و مدیریت قالب‌های پیامک سامانه
            </p>
          </div>
        </div>
        <CreateSmsTemplateDialog />
      </div>

      {/* Templates Table */}
      <Suspense fallback={<PageSpinner />}>
        <SmsTemplatesTable />
      </Suspense>
    </div>
  );
}
