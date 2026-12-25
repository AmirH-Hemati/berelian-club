"use client";

import {
  Landmark,
  ShieldCheck,
  ArrowLeftRight,
  UserRound,
  CircleCheck,
  CircleX,
  Copy,
} from "lucide-react";

import { Badge, Button } from "@repo/ui";

type Props = {
  bankName?: string;
  name?: string;
  iban?: string;
  isTransferable?: boolean;
};

export default function BankCard({
  bankName = "",
  name = "",
  iban = "",
  isTransferable = false,
}: Props) {
  const normalizedIban = iban.replace(/\s/g, "").toUpperCase();

  const displayIban = normalizedIban
    ? normalizedIban.replace(/(.{4})/g, "$1 ").trim()
    : "";

  const handleCopyIban = async () => {
    if (!normalizedIban) return;

    try {
      await navigator.clipboard.writeText(normalizedIban);
    } catch {
      // Clipboard access may be unavailable.
    }
  };

  return (
    <div
      dir="rtl"
      className="relative mx-auto w-full max-w-[420px] overflow-hidden rounded-2xl border bg-card p-5 shadow-sm sm:p-6"
    >
      {/* Decorative background */}
      <div className="pointer-events-none absolute -left-16 -top-16 size-40 rounded-full bg-primary/5 blur-2xl" />

      <div className="relative space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Landmark className="size-5" />
            </div>

            <div className="space-y-1">
              <p className="  text-100   text-muted-foreground">بانک حساب</p>

              <h3 className="font-bold">{bankName || "نام بانک"}</h3>
            </div>
          </div>

          <Badge
            variant="outline"
            className="gap-1 border-emerald-500/20 text-emerald-600"
          >
            <ShieldCheck className="size-3.5" />
            تأیید شده
          </Badge>
        </div>

        <div className="border-t" />

        {/* Account holder */}
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted">
            <UserRound className="size-5 text-muted-foreground" />
          </div>

          <div className="min-w-0 space-y-1">
            <p className="  text-100   text-muted-foreground">نام صاحب حساب</p>

            <p className="truncate   text-200   font-semibold">
              {name || "نام صاحب حساب"}
            </p>
          </div>
        </div>

        {/* IBAN */}
        <div className="rounded-xl border bg-muted/30 p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Landmark className="size-4" />

              <span className="  text-100   font-medium">شماره شبای بانکی</span>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="size-8 p-0"
              onClick={handleCopyIban}
              disabled={!normalizedIban}
              title="کپی شماره شبا"
            >
              <Copy className="size-4" />
            </Button>
          </div>

          <p
            dir="ltr"
            className="break-all text-left font-mono   text-200   font-semibold leading-7 tracking-wider"
          >
            {displayIban || "IR•••• •••• •••• •••• •••• ••••"}
          </p>
        </div>

        {/* Transferability */}
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border p-3 ${
            isTransferable
              ? "border-emerald-500/20 bg-emerald-500/5"
              : "border-destructive/20 bg-destructive/5"
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`flex size-9 items-center justify-center rounded-lg ${
                isTransferable
                  ? "bg-emerald-500/10 text-emerald-600"
                  : "bg-destructive/10 text-destructive"
              }`}
            >
              {isTransferable ? (
                <CircleCheck className="size-5" />
              ) : (
                <CircleX className="size-5" />
              )}
            </div>

            <div className="space-y-1">
              <p className="  text-100   text-muted-foreground">
                وضعیت انتقال وجه
              </p>

              <p
                className={`  text-200   font-semibold ${
                  isTransferable ? "text-emerald-600" : "text-destructive"
                }`}
              >
                {isTransferable ? "قابل انتقال" : "غیرقابل انتقال"}
              </p>
            </div>
          </div>

          <ArrowLeftRight
            className={`size-5 ${
              isTransferable ? "text-emerald-600" : "text-destructive"
            }`}
          />
        </div>

        {/* Footer */}
        <div className="flex items-center gap-2 border-t pt-4   text-100   text-muted-foreground">
          <ShieldCheck className="size-4 text-emerald-600" />
          اطلاعات حساب از طریق استعلام بانکی دریافت شده است.
        </div>
      </div>
    </div>
  );
}
