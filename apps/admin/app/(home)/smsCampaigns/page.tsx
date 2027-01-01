"use client";

import { Suspense } from "react";
import { Megaphone } from "lucide-react";

import PageSpinner from "@/components/PageSpinner";
import PageHeader from "@/components/PageHeader";

import { CreateSmsCampaignDialog } from "@/features/sms-campaigns/components/CreateSmsCampaignDialog";
import SmsCampaignsTable from "@/features/sms-campaigns/components/SmsCampaignsTable";

export default function SmsCampaignsPage() {
  return (
    <div dir="rtl" className="space-y-6 mt-5 ">
      <PageHeader
        title="کمپین‌های پیامکی"
        description="مشاهده، پیگیری و ایجاد ارسال گروهی پیامک"
        icon={Megaphone}
        action={<CreateSmsCampaignDialog />}
      />

      <Suspense fallback={<PageSpinner />}>
        <SmsCampaignsTable />
      </Suspense>
    </div>
  );
}
