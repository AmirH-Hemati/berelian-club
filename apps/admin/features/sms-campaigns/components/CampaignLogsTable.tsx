"use client";

import { useState } from "react";

import { DataTable } from "@/components/DataTable";
import { useGetCampaignLogs } from "../hooks/useGetCampaignLogs";
import { columns } from "./columnsLogs";
import axios from "axios";

interface Props {
  campaignId: string;
}

export function CampaignLogsTable({ campaignId }: Props) {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const { logs, pagination, isLoading, isError, refetch, error } =
    useGetCampaignLogs(campaignId, {
      page,
      limit,
    });

  const errorMessage = axios.isAxiosError(error)
    ? error.response?.data?.message
    : error?.message;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold">گزارش ارسال پیامک‌ها</h2>
          <p className="mt-1   text-100   text-muted-foreground">
            وضعیت ارسال هر پیامک به تفکیک گیرنده
          </p>
        </div>

        <span className="  text-100   text-muted-foreground">
          {pagination?.total?.toLocaleString("fa-IR") ?? 0} پیامک
        </span>
      </div>

      <DataTable
        columns={columns}
        data={logs}
        currentPage={pagination?.page ?? page}
        totalPages={pagination?.totalPages ?? 1}
        limit={pagination?.limit ?? limit}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        errorMessage={errorMessage || "دریافت گزارش پیامک‌ها با خطا مواجه شد."}
      />
    </section>
  );
}
