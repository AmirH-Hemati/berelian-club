"use client";

import type { RequestType } from "@repo/schema";

import { Button, Card, StatusBadge } from "@repo/ui";

import {
  CalendarDays,
  CalendarCheck,
  UserRoundCheck,
  MessageCircle,
  Eye,
  FileText,
} from "lucide-react";

import Link from "next/link";

import { convertDate } from "@/utils/helper";

import PersonInfo from "@/components/PersonInfo";

import { typesMap } from "../data/typesMap";

import RequestActions from "./RequestActions";

interface RequestMobileCardProps {
  request: RequestType;
}

export default function RequestMobileCard({ request }: RequestMobileCardProps) {
  const hasChat = ["approved", "completed"].includes(request.status);

  return (
    <Card
      dir="rtl"
      className="
        w-full gap-0 rounded-2xl
        border-border/80 bg-card
        p-4 shadow-sm
      "
    >
      {/* Request Header */}
      <div className="flex items-center gap-3">
        <div
          className="
            flex size-11 shrink-0
            items-center justify-center
            rounded-xl border border-primary/10
            bg-primary/10 text-primary
          "
        >
          <FileText className="size-5" strokeWidth={1.8} />
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <h3 className="text-300 font-semibold text-foreground">
            {typesMap[request.type]?.label}
          </h3>

          <p className="text-100 text-muted-foreground">درخواست سرمایه‌گذاری</p>
        </div>

        <RequestActions request={request} />
      </div>

      {/* Request Status */}
      <div className="mt-3">
        <StatusBadge status={request.status} />
      </div>

      {/* Request Information */}
      <div
        className="
          mt-3 space-y-3 rounded-xl
          border border-border/50
          bg-muted/50 p-3
          dark:bg-muted/30
        "
      >
        {/* Created At */}
        <div className="flex items-center justify-between gap-3">
          <div
            className="
              flex items-center gap-2
              text-100 text-muted-foreground
            "
          >
            <CalendarDays className="size-4 shrink-0" />
            <span>تاریخ ثبت</span>
          </div>

          <span className="text-200 font-medium tabular-nums text-foreground">
            {convertDate(request.createdAt)}
          </span>
        </div>

        {/* Completed At */}
        {request.completedAt && (
          <div className="flex items-center justify-between gap-3">
            <div
              className="
                flex items-center gap-2
                text-100 text-muted-foreground
              "
            >
              <CalendarCheck className="size-4 shrink-0" />
              <span>تاریخ تکمیل</span>
            </div>

            <span className="text-200 font-medium tabular-nums text-foreground">
              {convertDate(request.completedAt)}
            </span>
          </div>
        )}

        {/* Assigned To */}
        <div className="flex items-center justify-between gap-3">
          <div
            className="
              flex shrink-0 items-center gap-2
              text-100 text-muted-foreground
            "
          >
            <UserRoundCheck className="size-4 shrink-0" />
            <span>مسئول پیگیری</span>
          </div>

          <div className="min-w-0">
            <PersonInfo
              firstName={request.assignedTo?.firstName}
              lastName={request.assignedTo?.lastName}
              photo={request.assignedTo?.photo}
              subtitle="مسئول پیگیری"
              fallbackName="در انتظار تخصیص"
            />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div
        className="
          mt-3 flex items-center gap-2
          border-t border-border/60 pt-3
        "
      >
        <Button
          asChild
          variant="outline"
          className="
            h-10 flex-1 gap-2 rounded-lg
            border-border/80 bg-muted/30
            text-200 font-medium text-foreground
            hover:border-primary/30
            hover:bg-primary/5 hover:text-primary
          "
        >
          <Link href={`/account/requests/${request._id}`}>
            <Eye className="size-4" />
            مشاهده جزئیات
          </Link>
        </Button>

        {hasChat && (
          <Button
            asChild
            variant="outline"
            size="icon"
            className="
              size-10 shrink-0 rounded-lg
              border-border/80 bg-muted/30
              text-foreground
              hover:border-primary/30
              hover:bg-primary/5 hover:text-primary
            "
          >
            <Link
              href={`/account/chat/${request._id}`}
              aria-label="مشاهده گفتگو"
            >
              <MessageCircle className="size-4" />
            </Link>
          </Button>
        )}
      </div>
    </Card>
  );
}
