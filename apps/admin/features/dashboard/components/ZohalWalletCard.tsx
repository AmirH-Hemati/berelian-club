"use client";

import { RefreshCw, Wallet, CircleCheck, CircleAlert } from "lucide-react";

import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui";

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
    <Card className="overflow-hidden border-border/70 shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between gap-3 pb-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Wallet className="size-5" />
          </div>

          <div className="min-w-0 space-y-1">
            <CardTitle className="text-300 font-semibold">
              اعتبار پنل پیامکی
            </CardTitle>

            <CardDescription className="text-100">
              موجودی کیف پول زحل
            </CardDescription>
          </div>
        </div>

        <Badge
          variant="outline"
          className={
            hasBalance
              ? "gap-1.5 border-primary/20 bg-primary/10 text-primary"
              : "gap-1.5"
          }
        >
          {hasBalance ? (
            <CircleCheck className="size-3.5" />
          ) : (
            <CircleAlert className="size-3.5" />
          )}
          {hasBalance ? "دریافت اطلاعات موفق" : "نامشخص"}
        </Badge>
      </CardHeader>

      <CardContent>
        <div className="relative overflow-hidden rounded-2xl border border-primary/15 bg-primary/[0.045] p-5 sm:p-6">
          <div className="relative z-10 space-y-2 pl-16">
            <p className="text-200 text-muted-foreground">
              موجودی فعلی کیف پول زحل
            </p>

            {isLoading ? (
              <div className="h-10 w-48 animate-pulse rounded-lg bg-muted" />
            ) : hasBalance ? (
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="font-bold tracking-tight tabular-nums text-500">
                  {currencyFormatter.format(balance)}
                </span>

                <span className="text-200 text-muted-foreground">ریال</span>
              </div>
            ) : (
              <p className="text-200 font-medium text-muted-foreground">
                دریافت موجودی امکان‌پذیر نیست
              </p>
            )}
          </div>

          <div className="absolute left-5 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center rounded-2xl border border-primary/15 bg-primary/10 text-primary ">
            <Wallet className="size-6"  />
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="text-100 text-muted-foreground">
            برای مشاهده موجودی جدید، به‌روزرسانی کنید.
          </p>

          {onRefresh && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="shrink-0 gap-2"
              onClick={onRefresh}
              disabled={isLoading || isRefreshing}
            >
              <RefreshCw
                className={`size-3.5 ${isRefreshing ? "animate-spin" : ""}`}
              />
              به‌روزرسانی
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
