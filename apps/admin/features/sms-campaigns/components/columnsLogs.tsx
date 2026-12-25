"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { CalendarDays, Copy, MessageSquareText, Phone } from "lucide-react";

import { Badge } from "@repo/ui";
import type { SmsLog } from "../types/smsCampaign";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@repo/ui";

import { Button } from "@repo/ui";
import { Separator } from "@repo/ui";

function SmsLogDetails({ log }: { log: SmsLog }) {
  const status = log.status;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 gap-1.5 text-muted-foreground hover:text-foreground"
        >
          <MessageSquareText className="size-4" />
          جزئیات
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-lg" dir="rtl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquareText className="size-5 text-muted-foreground" />
            جزئیات پیامک
          </DialogTitle>

          <DialogDescription>اطلاعات ارسال پیامک به گیرنده</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* وضعیت و گیرنده */}
          <div className="flex items-center justify-between gap-3 rounded-lg bg-muted/50 p-3">
            <div className="space-y-1">
              <p className="  text-100   text-muted-foreground">شماره گیرنده</p>
              <p dir="ltr" className="  text-200   font-semibold">
                {log.phoneNumber || "—"}
              </p>
            </div>

            <Badge variant={statusVariants[status] ?? "secondary"}>
              {statusLabels[status] ?? status}
            </Badge>
          </div>

          {/* متن پیامک */}
          <div className="space-y-2">
            <p className="  text-200   font-medium">متن پیامک</p>
            <div className="rounded-lg border bg-muted/20 p-3">
              <p className="whitespace-pre-wrap break-words   text-200   leading-7">
                {log.message || "متنی ثبت نشده است."}
              </p>
            </div>
          </div>

          <Separator />

          {/* اطلاعات ارسال */}
          <div className="space-y-3">
            <p className="  text-200   font-semibold">اطلاعات ارسال</p>

            <DetailItem
              label="شناسه پیامک"
              value={log.providerMessageId}
              dir="ltr"
            />

            <DetailItem
              label="وضعیت مخابرات"
              value={log.providerStatusMessage}
            />

            <DetailItem label="زمان ارسال" value={formatDate(log.sentAt)} />
          </div>

          {/* خطا */}
          {log.errorMessage && (
            <>
              <Separator />

              <div className="space-y-2">
                <p className="  text-200   font-semibold text-destructive">
                  جزئیات خطا
                </p>

                <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-3">
                  <p className="whitespace-pre-wrap break-words   text-200   leading-6 text-destructive">
                    {log.errorMessage}
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function DetailItem({
  label,
  value,
  dir,
}: {
  label: string;
  value?: string | null;
  dir?: "ltr" | "rtl";
}) {
  return (
    <div className="flex items-start justify-between gap-4   text-200  ">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span dir={dir} className="break-all text-left">
        {value || "—"}
      </span>
    </div>
  );
}

const statusLabels: Record<string, string> = {
  queued: "در انتظار ارسال",
  processing: "در حال پردازش",
  sent: "ارسال شده",
  failed: "ناموفق",
  delivered: "تحویل داده شده",
};

const statusVariants: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  queued: "secondary",
  processing: "outline",
  sent: "default",
  failed: "destructive",
  delivered: "default",
};

const formatDate = (date?: string) => {
  if (!date) return "—";

  return new Date(date).toLocaleString("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const copyText = async (value?: string) => {
  if (!value) return;
  await navigator.clipboard.writeText(value);
};

export const columns: ColumnDef<SmsLog>[] = [
  {
    accessorKey: "phoneNumber",
    header: "گیرنده",
    cell: ({ row }) => (
      <div className="flex items-center gap-2 min-w-[130px]">
        <div className="flex size-8 items-center justify-center rounded-full bg-muted">
          <Phone className="size-4 text-muted-foreground" />
        </div>

        <div className="flex flex-col">
          <span dir="ltr" className="  text-200   font-medium text-right">
            {row.original.phoneNumber}
          </span>
          <span className="  text-100   text-muted-foreground">
            گیرنده پیامک
          </span>
        </div>
      </div>
    ),
  },
  {
    accessorKey: "message",
    header: "متن پیامک",
    cell: ({ row }) => (
      <div
        className="max-w-[280px] truncate   text-200   text-muted-foreground"
        title={row.original.message}
      >
        {row.original.message || "—"}
      </div>
    ),
  },
  {
    accessorKey: "status",
    header: "وضعیت",
    cell: ({ row }) => {
      const status = row.original.status;

      return (
        <Badge variant={statusVariants[status] ?? "secondary"}>
          {statusLabels[status] ?? status}
        </Badge>
      );
    },
  },
  {
    accessorKey: "providerStatusMessage",
    header: "وضعیت مخابرات",
    cell: ({ row }) => (
      <span className="  text-200   text-muted-foreground">
        {row.original.providerStatusMessage || "—"}
      </span>
    ),
  },
  {
    accessorKey: "providerMessageId",
    header: "شناسه پیامک",
    cell: ({ row }) => {
      const id = row.original.providerMessageId;

      return (
        <div className="flex items-center gap-1">
          <span dir="ltr" className="  text-100   text-muted-foreground">
            {id || "—"}
          </span>

          {id && (
            <button
              type="button"
              onClick={() => copyText(id)}
              className="rounded p-1 text-muted-foreground hover:bg-muted"
              title="کپی شناسه"
            >
              <Copy className="size-3.5" />
            </button>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "sentAt",
    header: "زمان ارسال",
    cell: ({ row }) => (
      <div className="flex min-w-[130px] items-center gap-2   text-100   text-muted-foreground">
        <CalendarDays className="size-4 shrink-0" />
        {formatDate(row.original.sentAt)}
      </div>
    ),
  },

  {
    id: "details",
    header: "جزئیات",
    enableSorting: false,
    cell: ({ row }) => <SmsLogDetails log={row.original} />,
  },
];
