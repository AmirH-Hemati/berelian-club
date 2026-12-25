"use client";

import { useParams, useRouter } from "next/navigation";
import { ArrowRight, RefreshCw } from "lucide-react";

import { Button } from "@repo/ui";
import { useGetCampaign } from "@/features/sms-campaigns/hooks/useGetCampaign";
import { CampaignOverview } from "@/features/sms-campaigns/components/CampaignOverview";
import { CampaignLogsTable } from "@/features/sms-campaigns/components/CampaignLogsTable";
import axios from "axios";

export default function SmsCampaignDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const campaignId = params.id as string;

  const { campaign, isLoading, isError, refetch, error } =
    useGetCampaign(campaignId);

  const errorMessage = axios.isAxiosError(error)
    ? error.response?.data?.message
    : error?.message;

  if (isLoading) {
    return (
      <div className="space-y-4 p-4">
        <div className="h-10 w-48 animate-pulse rounded-lg bg-muted" />
        <div className="h-28 animate-pulse rounded-xl bg-muted" />
        <div className="h-48 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  if (isError || !campaign) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 p-6">
        <p className="  text-200   text-destructive">
          {errorMessage || "اطلاعات کمپین دریافت نشد."}
        </p>

        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.back()}>
            بازگشت
          </Button>

          <Button onClick={() => refetch()}>
            <RefreshCw className="ml-2 size-4" />
            تلاش مجدد
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => router.back()}
        className="gap-2"
      >
        <ArrowRight className="size-4" />
        بازگشت به کمپین‌ها
      </Button>

      <CampaignOverview campaign={campaign} />

      <CampaignLogsTable campaignId={campaignId} />
    </div>
  );
}
