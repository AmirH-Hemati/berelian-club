"use client";

import PageSpinner from "@/components/PageSpinner";
import { CreateSmsCampaignDialog } from "@/features/sms-campaigns/components/CreateSmsCampaignDialog";
import SmsCampaignsTable from "@/features/sms-campaigns/components/SmsCampaignsTable";
import { Megaphone } from "lucide-react";
import { Suspense } from "react";

export default function SmsCampaignsPage() {
  return (
    <div className="mt-5 space-y-5">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Megaphone className="size-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-foreground">
              کمپین‌های پیامکی
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              مشاهده، پیگیری و ایجاد ارسال گروهی پیامک
            </p>
          </div>
        </div>

        <CreateSmsCampaignDialog />
      </div>

      <Suspense fallback={<PageSpinner />}>
        <SmsCampaignsTable />
      </Suspense>
    </div>
  );
}
