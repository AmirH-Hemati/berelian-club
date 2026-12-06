"use client";

import { CreditCard, Wifi, ShieldCheck, Landmark } from "lucide-react";

type Props = {
  bankName?: string;
  cardNumber?: string;
  accountHolderName?: string;
  iban?: string;
};

export default function BankCard({
  bankName = "",
  cardNumber = "",
  accountHolderName = "",
  iban = "",
}: Props) {
  const digits = cardNumber.replace(/\D/g, "").slice(0, 16);

  const displayNumber = digits ? digits.replace(/(.{4})/g, "$1  ").trim() : "";

  const normalizedIban = iban.replace(/\s/g, "").toUpperCase();

  const displayIban = normalizedIban
    ? normalizedIban.replace(/^IR/, "IR ").replace(/(\d{4})(?=\d)/g, "$1 ")
    : "";

  return (
    <div
      dir="rtl"
      className="relative mx-auto w-full  overflow-hidden rounded-2xl bg-gradient-to-br from-[#172b4d] via-[#17243c] to-[#101827] p-4 text-white shadow-lg shadow-slate-950/20 sm:p-5"
    >
      {/* Decorative background */}
      <div className="pointer-events-none absolute -left-16 -top-20 size-48 rounded-full border border-white/10" />
      <div className="pointer-events-none absolute -left-8 -top-12 size-36 rounded-full border border-white/10" />
      <div className="pointer-events-none absolute -bottom-24 -right-12 size-52 rounded-full bg-[#c6a76a]/10 blur-2xl" />

      <div className="relative space-y-4">
        {/* Header */}

        {/* Header + Chip */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            {/* Chip */}
            <div className="relative flex h-8 w-11 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[#e2c995]/60 bg-gradient-to-br from-[#f0dfb0] via-[#c6a76a] to-[#927344]">
              <div className="absolute inset-y-0 left-1/3 w-px bg-[#8e7448]/50" />
              <div className="absolute inset-y-0 right-1/3 w-px bg-[#8e7448]/50" />
              <div className="absolute inset-x-0 top-1/3 h-px bg-[#8e7448]/50" />
              <div className="absolute inset-x-0 bottom-1/3 h-px bg-[#8e7448]/50" />
              <div className="absolute inset-1 rounded-sm border border-[#8e7448]/40" />
            </div>

            <Wifi className="size-4 shrink-0 rotate-90 text-white/60" />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="text-lg font-bold text-[#e2c995]">B</span>
            <div className="flex size-8 items-center justify-center rounded-full border border-[#d6bc83]/50 bg-[#d6bc83]/10">
              <CreditCard className="size-4 text-[#e2c995]" />
            </div>
          </div>
        </div>

        <div className="min-w-0">
          <p
            dir="ltr"
            className="text-right text-100 font-medium tracking-[0.2em] text-white/50"
          >
            نام بانک{" "}
          </p>
          <p className="mt-1 truncate text-200 font-semibold text-white/90">
            {bankName || "نام بانک"}
          </p>
        </div>

        {/* Card number */}
        <div className="space-y-1">
          <p className="text-right text-100 font-medium text-white/50">
            شماره کارت
          </p>

          <p
            dir="ltr"
            className="text-right font-mono text-300 font-medium tracking-wider text-white drop-shadow-sm"
          >
            {displayNumber || "••••  ••••  ••••  ••••"}
          </p>
        </div>

        {/* IBAN */}
        <div className="space-y-1">
          <div className="flex items-center justify-start gap-1.5 text-white/50">
            <Landmark className="size-3.5" />
            <p className="text-100">شماره شبا</p>
          </div>

          <p
            dir="ltr"
            className="break-all text-right font-mono text-200 font-medium tracking-wide text-white/85"
          >
            {displayIban || "IR •••• •••• •••• •••• •••• ••••"}
          </p>
        </div>

        {/* Footer */}
        <div className="flex items-end justify-between gap-3 border-t border-white/10 pt-3">
          <div className="min-w-0 space-y-1">
            <p className="text-100 text-white/50">صاحب حساب</p>

            <p className="truncate text-200 font-semibold text-white/95">
              {accountHolderName || "نام صاحب حساب"}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 text-[#e2c995]">
            <ShieldCheck className="size-3.5" />
            <span className="text-100 font-medium">تأیید شده</span>
          </div>
        </div>
      </div>
    </div>
  );
}
