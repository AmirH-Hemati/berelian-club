"use client";

import {
  FileQuestion,
  FileText,
  TrendingDown,
  TrendingUp,
  ArrowLeft,
  FileX,
} from "lucide-react";

import {
  ScrollArea,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  StatusBadge,
  CardSkeleton,
} from "@repo/ui";

import AsyncState from "@/components/AsyncState";
import { convertDate } from "@/utils/helper";

import type { RequestType } from "@repo/schema";

import Link from "next/link";

import { useRecentRequests } from "../hooks/useRecentRequests";

const typesMap = {
  renew_contract: {
    label: "تمدید قرارداد",
    icon: FileText,
  },
  increase_capital: {
    label: "افزایش سرمایه",
    icon: TrendingUp,
  },
  decrease_capital: {
    label: "کاهش سرمایه",
    icon: TrendingDown,
  },
  cancel_contract: {
    label: "لغو قرارداد",
    icon: FileX,
  },
};

export default function RecentRequests() {
  const { requests, isLoading, isError, refetch } = useRecentRequests();

  return (
    <Card
      dir="rtl"
      className="overflow-hidden rounded-2xl border-border/60 bg-card shadow-sm"
    >
      {/* Header */}
      <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0 border-b border-border/50 bg-card px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <FileQuestion className="size-5" strokeWidth={1.8} />
          </div>

          <div className="space-y-1">
            <CardTitle className="text-base font-bold">
              درخواست‌های در جریان شما
            </CardTitle>

            <p className="text-100 text-muted-foreground">
              {requests?.length
                ? `${requests.length.toLocaleString("fa-IR")} درخواست`
                : "درخواستی برای نمایش وجود ندارد"}
            </p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4">
        <AsyncState
          data={requests}
          isLoading={isLoading}
          isError={isError}
          refetch={refetch}
          loading={<CardSkeleton />}
          emptyTitle="هیچ درخواستی ثبت نشده است"
          emptyDescription="شما تاکنون درخواستی ثبت نکرده‌اید. درخواست‌های ثبت‌شده شما در این قسمت نمایش داده می‌شوند."
          emptyIcon={FileQuestion}
        >
          <ScrollArea className="h-80">
            <div className="space-y-3">
              {requests?.map((req: RequestType) => {
                const config = typesMap[req.type as keyof typeof typesMap];

                if (!config) return null;

                const Icon = config.icon;

                return (
                  <div
                    key={req._id}
                    className="
                      rounded-xl
                      border border-border/60
                      bg-muted/30
                      p-4
                      transition-colors duration-200
                      hover:bg-muted/50
                    "
                  >
                    {/* Request Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-primary/10 bg-primary/[0.07] text-primary">
                          <Icon className="size-4" strokeWidth={1.8} />
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-200 font-semibold text-foreground">
                            {config.label}
                          </p>

                          <p className="mt-1 truncate text-100 text-muted-foreground">
                            درخواست ثبت‌شده شما
                          </p>
                        </div>
                      </div>

                      <StatusBadge status={req.status} />
                    </div>

                    {/* Request Description */}
                    {req.description && (
                      <p className="mt-3 line-clamp-2 text-100 leading-6 text-muted-foreground">
                        {req.description}
                      </p>
                    )}

                    {/* Request Footer */}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-3">
                      <span className="text-100 text-muted-foreground">
                        تاریخ ثبت: {convertDate(req.createdAt)}
                      </span>

                      <Link
                        href={`/account/requests/${req._id}`}
                        className="
                          inline-flex items-center gap-1.5
                          text-100 font-semibold text-primary
                          transition-colors
                          hover:text-primary/80
                        "
                      >
                        مشاهده جزئیات
                        <ArrowLeft className="size-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        </AsyncState>
      </CardContent>
    </Card>
  );
}
