"use client";

import { Wallet, RefreshCw, CircleCheck } from "lucide-react";

import { Button, Card, CardContent, CardHeader, CardTitle } from "@repo/ui";

interface ZohalWalletCardProps {
  balance: number | null;
  isLoading?: boolean;
  isRefreshing?: boolean;
  onRefresh?: () => void;
}

const currencyFormatter = new Intl.NumberFormat("fa-IR", {
  maximumFractionDigits: 0,
});

export default function ZohalWalletCard({
  balance,
  isLoading = false,
  isRefreshing = false,
  onRefresh,
}: ZohalWalletCardProps) {
  const hasBalance = balance !== null && Number.isFinite(balance);

  return (
    <Card className="relative flex h-full flex-col gap-0 overflow-hidden border-emerald-500/20 bg-gradient-to-bl from-emerald-500/10 via-card to-card shadow-sm">
      {/* Decorative background */}
      <div className="pointer-events-none absolute -left-8 -top-8 size-32 rounded-full bg-emerald-500/10 blur-3xl" />

      <CardHeader className="relative flex flex-row items-center justify-between gap-3 p-4 pb-3">
        <div className="flex items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <Wallet className="size-5" />
          </div>

          <CardTitle className="  text-200   font-semibold sm:text-base">
            کیف پول زحل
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
            aria-label="به‌روزرسانی موجودی"
          >
            <RefreshCw
              className={`size-4 ${isRefreshing ? "animate-spin" : ""}`}
            />
          </Button>
        )}
      </CardHeader>

      <CardContent className="relative flex flex-1 flex-col gap-3 p-4 pt-0">
        {/* Balance */}
        <div className="flex flex-1 flex-col justify-center rounded-xl border border-emerald-500/15 bg-emerald-500/[0.06] px-4 py-4">
          <p className="mb-1.5   text-100   text-muted-foreground">
            موجودی کیف پول
          </p>

          {isLoading ? (
            <div className="h-9 w-36 animate-pulse rounded-lg bg-muted" />
          ) : hasBalance ? (
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight tabular-nums text-emerald-600 dark:text-emerald-400">
                {currencyFormatter.format(balance)}
              </span>

              <span className="  text-100   text-muted-foreground">ریال</span>
            </div>
          ) : (
            <p className="  text-200   text-muted-foreground">
              موجودی در دسترس نیست
            </p>
          )}
        </div>

        {/* Status */}
        <div className="flex min-h-10 items-center justify-between rounded-xl border border-border/60 bg-background/40 px-3">
          <span className="  text-100   text-muted-foreground">
            وضعیت دریافت
          </span>

          {isLoading ? (
            <div className="h-5 w-12 animate-pulse rounded-full bg-muted" />
          ) : (
            <div
              className={`flex items-center gap-1.5   text-100   font-medium ${
                hasBalance
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-muted-foreground"
              }`}
            >
              {hasBalance && <CircleCheck className="size-3.5" />}
              {hasBalance ? "موفق" : "نامشخص"}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
