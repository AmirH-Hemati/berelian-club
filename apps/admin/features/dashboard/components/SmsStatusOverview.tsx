"use client";

import {
  Activity,
  ArrowUpLeft,
  CheckCircle2,
  Clock3,
  MessageSquareText,
  RefreshCw,
  Wallet,
  XCircle,
} from "lucide-react";

import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Progress,
  Separator,
} from "@repo/ui";
import Link from "next/link";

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

const numberFormatter = new Intl.NumberFormat("fa-IR");

const currencyFormatter = new Intl.NumberFormat("fa-IR", {
  maximumFractionDigits: 0,
});

function formatNumber(value: number) {
  return numberFormatter.format(value);
}

function formatCurrency(value: number) {
  return currencyFormatter.format(value);
}

function MetricItem({
  title,
  value,
  description,
  icon: Icon,
  variant = "default",
}: {
  title: string;
  value: number;
  description: string;
  icon: React.ElementType;
  variant?: "default" | "danger";
}) {
  const isDanger = variant === "danger";

  return (
    <div className="flex min-w-0 items-center gap-3 rounded-xl border border-border/70 bg-background/70 p-3.5">
      <div
        className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
          isDanger
            ? "bg-destructive/10 text-destructive"
            : "bg-primary/10 text-primary"
        }`}
      >
        <Icon className="size-5" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{title}</p>

        <p className="mt-1 text-xl font-bold tabular-nums">
          {formatNumber(value)}
        </p>

        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
          {description}
        </p>
      </div>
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
  const totalProcessed = sent + failed;

  const successRate =
    totalProcessed > 0 ? Math.round((sent / totalProcessed) * 100) : 0;

  const connectionConfig = {
    connected: {
      label: "متصل",
      className: "border-primary/20 bg-primary/10 text-primary",
      dotClassName: "bg-primary",
    },
    disconnected: {
      label: "قطع ارتباط",
      className: "border-destructive/20 bg-destructive/10 text-destructive",
      dotClassName: "bg-destructive",
    },
    unknown: {
      label: "نامشخص",
      className: "border-border bg-muted text-muted-foreground",
      dotClassName: "bg-muted-foreground",
    },
  }[connectionStatus];

  return (
    <Card className="overflow-hidden border-border/70 shadow-sm">
      <CardHeader className="flex flex-row items-start justify-between gap-3 pb-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <MessageSquareText className="size-5" />
          </div>

          <div className="min-w-0 space-y-1">
            <CardTitle className="text-300 font-semibold">
              وضعیت پنل پیامکی
            </CardTitle>

            <CardDescription className="text-100">
              گزارش وضعیت اعتبار و عملکرد ارسال پیامک‌ها
            </CardDescription>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Badge
            variant="outline"
            className={`gap-1.5 whitespace-nowrap ${connectionConfig.className}`}
          >
            <span
              className={`size-1.5 rounded-full ${connectionConfig.dotClassName}`}
            />
            {connectionConfig.label}
          </Badge>

          {onRefresh && (
            <Button
              variant="ghost"
              size="icon"
              className="size-9 shrink-0 rounded-lg"
              onClick={onRefresh}
              disabled={isRefreshing || isLoading}
              aria-label="به‌روزرسانی وضعیت پیامک"
            >
              <RefreshCw
                className={`size-4 ${isRefreshing ? "animate-spin" : ""}`}
              />
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Balance */}
        <div className="relative overflow-hidden rounded-2xl border border-primary/15 bg-primary/[0.045] p-4 sm:p-5">
          <div className="relative z-10 flex items-center justify-between gap-3">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-200 text-muted-foreground">
                <Wallet className="size-4 text-primary" />
                موجودی اعتبار پنل
              </div>

              {isLoading ? (
                <div className="h-9 w-36 animate-pulse rounded-md bg-muted" />
              ) : (
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="text-500 font-bold tracking-tight tabular-nums sm:text-500">
                    {balance === null ? "—" : formatCurrency(balance)}
                  </span>

                  {balance !== null && (
                    <span className="text-100 text-muted-foreground">
                      تومان
                    </span>
                  )}
                </div>
              )}

              <p className="text-100 text-muted-foreground">
                {balance === null
                  ? "اطلاعات موجودی در دسترس نیست"
                  : "اعتبار باقی‌مانده حساب پیامکی"}
              </p>
            </div>

            <div className="hidden size-12 border-primary/15 items-center justify-center rounded-2xl bg-primary/10 text-primary sm:flex">
              <Wallet className="size-6" />
            </div>
          </div>

          <div className="pointer-events-none absolute -left-8 -top-10 size-32 rounded-full bg-primary/5 blur-2xl" />
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <MetricItem
            title="ارسال موفق"
            value={sent}
            description="پیامک‌های ارسال‌شده"
            icon={CheckCircle2}
          />

          <MetricItem
            title="ارسال ناموفق"
            value={failed}
            description="پیامک‌های ناموفق"
            icon={XCircle}
            variant="danger"
          />

          <MetricItem
            title="در انتظار ارسال"
            value={pending}
            description="پیامک‌های در صف"
            icon={Clock3}
          />
        </div>

        <Separator />

        {/* Success Rate */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Activity className="size-4 text-primary" />
              <span className="text-sm font-medium">نرخ موفقیت ارسال</span>
            </div>

            <span className="text-200 font-bold tabular-nums text-primary">
              {totalProcessed > 0
                ? `${formatNumber(successRate)}٪`
                : "بدون داده"}
            </span>
          </div>

          <Progress value={successRate} className="h-2.5 bg-muted" />

          <div className="flex items-center justify-between text-100 text-muted-foreground">
            <span>
              {formatNumber(sent)} موفق از {formatNumber(totalProcessed)} پیامک
              پردازش‌شده
            </span>

            <span>{formatNumber(failed)} ناموفق</span>
          </div>
        </div>
      </CardContent>

      <Separator />

      <CardFooter className="justify-end py-3">
        <Link
          href="/smsCampaigns"
          className="gap-2 text-primary hover:text-primary flex text-200"
        >
          مشاهده گزارش پیامک‌ها
          <ArrowUpLeft className="size-3" />
        </Link>
      </CardFooter>
    </Card>
  );
}
