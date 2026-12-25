"use client";

import {
  MessageSquareText,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock3,
  type LucideIcon,
} from "lucide-react";

import { Button, Card, CardContent, CardHeader, CardTitle } from "@repo/ui";

type SmsConnectionStatus = "connected" | "disconnected" | "unknown";

interface SmsStatusOverviewProps {
  balance: number | null;
  sent: number;
  failed: number;
  pending: number;
  connectionStatus: SmsConnectionStatus;
  isLoading?: boolean;
  isRefreshing?: boolean;
  onRefresh?: () => void;
}

const numberFormatter = new Intl.NumberFormat("fa-IR", {
  maximumFractionDigits: 0,
});

const connectionConfig = {
  connected: {
    label: "متصل",
    className: "text-emerald-600 dark:text-emerald-400",
    dotClassName: "bg-emerald-500",
  },

  disconnected: {
    label: "قطع ارتباط",
    className: "text-destructive",
    dotClassName: "bg-destructive",
  },

  unknown: {
    label: "نامشخص",
    className: "text-muted-foreground",
    dotClassName: "bg-muted-foreground",
  },
};

interface MetricItemProps {
  title: string;
  value: number;
  icon: LucideIcon;
  className: string;
  isLoading: boolean;
}

function MetricItem({
  title,
  value,
  icon: Icon,
  className,
  isLoading,
}: MetricItemProps) {
  return (
    <div className="flex min-w-0 flex-col items-center justify-center gap-1">
      <div className={`flex items-center gap-1.5 ${className}`}>
        <Icon className="size-3.5" />

        {isLoading ? (
          <div className="h-5 w-8 animate-pulse rounded bg-muted" />
        ) : (
          <span className="text-base font-bold tabular-nums">
            {numberFormatter.format(value)}
          </span>
        )}
      </div>

      <span className="  text-100   text-muted-foreground">{title}</span>
    </div>
  );
}

export default function SmsStatusOverview({
  balance,
  sent,
  failed,
  pending,
  connectionStatus,
  isLoading = false,
  isRefreshing = false,
  onRefresh,
}: SmsStatusOverviewProps) {
  const status = connectionConfig[connectionStatus];

  const hasBalance = balance !== null && Number.isFinite(balance);

  return (
    <Card className="relative flex h-full flex-col gap-0 overflow-hidden border-blue-500/20 bg-gradient-to-bl from-blue-500/10 via-card to-card shadow-sm">
      {/* Decorative background */}
      <div className="pointer-events-none absolute -left-8 -top-8 size-32 rounded-full bg-blue-500/10 blur-3xl" />

      <CardHeader className="relative flex flex-row items-center justify-between gap-3 p-4 pb-3">
        <div className="flex items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-blue-500/20 bg-blue-500/15 text-blue-600 dark:text-blue-400">
            <MessageSquareText className="size-5" />
          </div>

          <CardTitle className="  text-200   font-semibold sm:text-base">
            پنل پیامکی
          </CardTitle>
        </div>

        {onRefresh && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 rounded-lg text-muted-foreground"
            onClick={onRefresh}
            disabled={isLoading || isRefreshing}
            aria-label="به‌روزرسانی پنل پیامکی"
          >
            <RefreshCw
              className={`size-4 ${isRefreshing ? "animate-spin" : ""}`}
            />
          </Button>
        )}
      </CardHeader>

      <CardContent className="relative flex flex-1 flex-col gap-3 p-4 pt-0">
        {/* Balance */}
        <div className="flex flex-1 flex-col justify-center rounded-xl border border-blue-500/15 bg-blue-500/[0.06] px-4 py-4">
          <p className="mb-1.5   text-100   text-muted-foreground">
            اعتبار پنل پیامکی
          </p>

          {isLoading ? (
            <div className="h-9 w-36 animate-pulse rounded-lg bg-muted" />
          ) : hasBalance ? (
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight tabular-nums text-blue-600 dark:text-blue-400">
                {numberFormatter.format(balance)}
              </span>

              <span className="  text-100   text-muted-foreground">تومان</span>
            </div>
          ) : (
            <p className="  text-200   text-muted-foreground">
              موجودی در دسترس نیست
            </p>
          )}
        </div>

        {/* Metrics */}
        <div className="grid min-h-10 grid-cols-3 items-center divide-x divide-x-reverse divide-border/60 rounded-xl border border-border/60 bg-background/40 py-2">
          <MetricItem
            title="موفق"
            value={sent}
            icon={CheckCircle2}
            className="text-emerald-600 dark:text-emerald-400"
            isLoading={isLoading}
          />

          <MetricItem
            title="ناموفق"
            value={failed}
            icon={XCircle}
            className="text-destructive"
            isLoading={isLoading}
          />

          <MetricItem
            title="در انتظار"
            value={pending}
            icon={Clock3}
            className="text-amber-600 dark:text-amber-400"
            isLoading={isLoading}
          />
        </div>

        {/* Connection status */}
        <div className="flex min-h-8 items-center justify-between px-1">
          <span className="  text-100   text-muted-foreground">
            وضعیت اتصال
          </span>

          {isLoading ? (
            <div className="h-4 w-12 animate-pulse rounded bg-muted" />
          ) : (
            <div
              className={`flex items-center gap-1.5   text-100   font-medium ${status.className}`}
            >
              <span className={`size-2 rounded-full ${status.dotClassName}`} />
              {status.label}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
