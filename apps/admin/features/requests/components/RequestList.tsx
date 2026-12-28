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
  CardSkeleton,
  StatusBadge,
} from "@repo/ui";

import AsyncState from "@/components/AsyncState";
import type { RequestType } from "@repo/schema";
import Link from "next/link";
import { AxiosError } from "axios";

export const typesMap = {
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

interface RequestListProps {
  requests?: RequestType[];
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
  title?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  newRequest?: boolean;
  error?: AxiosError<{ message?: string }> | Error | null;
}

export default function RequestList({
  requests,
  isLoading,
  isError,
  refetch,
  error,
  title = "درخواست‌های اخیر",
  emptyTitle = "درخواستی وجود ندارد",
  emptyDescription = "در حال حاضر درخواستی برای نمایش وجود ندارد.",
  newRequest = false,
}: RequestListProps) {
  return (
    <Card
      dir="rtl"
      className="
        overflow-hidden
        rounded-2xl
        border-border/60
        bg-card
        shadow-sm
      "
    >
      {/* Header */}
      <CardHeader
        className="
          flex flex-row items-center justify-between
          gap-3 space-y-0
          border-b border-border/50
          bg-card
          px-5 py-4
        "
      >
        <div className="flex items-center gap-3">
          <div
            className="
              flex size-10 shrink-0
              items-center justify-center
              rounded-xl
              bg-primary/10
              text-primary
            "
          >
            <FileQuestion className="size-5" strokeWidth={1.8} />
          </div>

          <div className="space-y-1">
            <CardTitle className="text-base font-bold">{title}</CardTitle>

            <p className="  text-100   text-muted-foreground">
              {requests?.length
                ? `${requests.length.toLocaleString("fa-IR")} درخواست`
                : "بدون درخواست"}
            </p>
          </div>
        </div>

        {newRequest && requests && requests.length > 0 && (
          <span
            className="
              shrink-0 rounded-full
              bg-primary/10
              px-3 py-1
                text-100   font-medium
              text-primary
            "
          >
            جدید
          </span>
        )}
      </CardHeader>

      <CardContent className="p-4">
        <AsyncState
          data={requests}
          isLoading={isLoading}
          isError={isError}
          refetch={refetch}
          loading={<CardSkeleton />}
          emptyTitle={emptyTitle}
          emptyDescription={emptyDescription}
          emptyIcon={FileQuestion}
          error={error}
        >
          <ScrollArea className="h-80">
            <div className="space-y-3">
              {requests?.map((req) => {
                const config = typesMap[req.type as keyof typeof typesMap];

                if (!config) return null;

                const Icon = config.icon;

                const user = req.investor as unknown as {
                  firstName?: string;
                  lastName?: string;
                };

                const fullName = [user?.firstName, user?.lastName]
                  .filter(Boolean)
                  .join(" ");

                return (
                  <div
                    key={req._id}
                    className={`
                      rounded-xl
                      border
                      p-4
                      transition-colors duration-200
                      ${
                        newRequest
                          ? "border-primary/20 bg-primary/[0.04] hover:bg-primary/[0.07]"
                          : "border-border/60 bg-muted/30 hover:bg-muted/50"
                      }
                    `}
                  >
                    {/* Request Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className="
                            flex size-9 shrink-0
                            items-center justify-center
                            rounded-lg
                            border border-primary/10
                            bg-primary/[0.07]
                            text-primary
                          "
                        >
                          <Icon className="size-4" strokeWidth={1.8} />
                        </div>

                        <div className="min-w-0">
                          <p className="truncate   text-200   font-semibold text-foreground">
                            درخواست {config.label}
                          </p>

                          <p className="mt-1 truncate   text-100   text-muted-foreground">
                            {fullName || "کاربر"}
                          </p>
                        </div>
                      </div>

                      {newRequest ? (
                        <span
                          className="
                            shrink-0 rounded-full
                            bg-primary/10
                            px-2.5 py-1
                              text-100   font-medium
                            text-primary
                          "
                        >
                          جدید
                        </span>
                      ) : (
                        <StatusBadge status={req.status} />
                      )}
                    </div>

                    {/* Description */}
                    {req.description && (
                      <p
                        className="
                          mt-3 line-clamp-2
                            text-100   leading-6
                          text-muted-foreground
                        "
                      >
                        {req.description}
                      </p>
                    )}

                    {/* Footer */}
                    <div
                      className="
                        mt-3 flex items-center
                        justify-between
                        border-t border-border/50
                        pt-3
                      "
                    >
                      <span className="  text-100   text-muted-foreground">
                        اطلاعات درخواست
                      </span>

                      <Link
                        href={`/requests/${req._id}`}
                        className="
                          inline-flex items-center gap-1.5
                            text-100   font-semibold
                          text-primary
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
