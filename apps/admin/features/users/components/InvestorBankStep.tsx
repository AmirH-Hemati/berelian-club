"use client";

import {
  Landmark,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
} from "lucide-react";

import { Badge, Button, Card, Field, FieldLabel, Input } from "@repo/ui";

import { Controller, useFormContext, useWatch } from "react-hook-form";

import type { CreateUserInputTypes } from "@repo/schema";

import { useInquiryUserBank } from "../hooks/useInquiryUserBank";
import BankCard from "./BankCard";
import UserFormActions from "./UserFormActions";

type Props = {
  onPrevious: () => void;
  onNext: () => void;
  isSubmitting?: boolean;
};

const BANK_FIELDS = [
  "bank.iban",
  "bank.name",
  "bank.bankName",
  "bank.isTransferable",
] as const;

const normalizeIban = (value?: string) =>
  (value ?? "").replace(/[\s-]/g, "").toUpperCase();

const formatIban = (value?: string) => {
  const normalized = normalizeIban(value).slice(0, 26);

  return normalized.replace(/(.{4})/g, "$1 ").trim();
};

export default function InvestorBankStep({
  onPrevious,
  onNext,
  isSubmitting = false,
}: Props) {
  const { control, setValue, trigger } = useFormContext<CreateUserInputTypes>();

  const { inquiryUserBankAsync, isChecking, error, resetInquiry } =
    useInquiryUserBank();

  const bankValues = useWatch({
    control,
    name: "bank",
  });

  console.log(bankValues);

  const iban = bankValues?.iban ?? "";
  const normalizedIban = normalizeIban(iban);

  const hasValidIbanFormat = /^IR\d{24}$/.test(normalizedIban);

  const hasBankInfo = Boolean(
    hasValidIbanFormat &&
    bankValues?.name?.trim() &&
    bankValues?.bankName?.trim() &&
    typeof bankValues?.isTransferable === "boolean",
  );

  const handleIbanChange = (value: string) => {
    const formattedValue = formatIban(value);

    setValue("bank.iban", formattedValue, {
      shouldDirty: true,
      shouldValidate: true,
    });

    setValue("bank.name", "", { shouldDirty: true });
    setValue("bank.bankName", "", { shouldDirty: true });
    setValue("bank.isTransferable", undefined, {
      shouldDirty: true,
    });

    resetInquiry();
  };

  const handleInquiry = async () => {
    if (!hasValidIbanFormat || isChecking) return;

    try {
      const result = await inquiryUserBankAsync({
        iban: normalizedIban,
      });

      setValue("bank.iban", result.iban, {
        shouldDirty: true,
        shouldValidate: true,
      });

      setValue("bank.name", result.name, {
        shouldDirty: true,
        shouldValidate: true,
      });

      setValue("bank.bankName", result.bankName, {
        shouldDirty: true,
        shouldValidate: true,
      });

      setValue("bank.isTransferable", result.isTransferable, {
        shouldDirty: true,
        shouldValidate: true,
      });
    } catch {
      // خطا از طریق error هوک نمایش داده می‌شود.
    }
  };

  const handleNext = async () => {
    if (!hasBankInfo) return;

    const isValid = await trigger(BANK_FIELDS);

    if (!isValid) return;

    onNext();
  };

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden p-4 shadow-none sm:p-5">
        <div className="flex items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Landmark className="size-5" />
          </div>

          <div className="min-w-0 space-y-1">
            <h3 className="font-semibold">اطلاعات بانکی سرمایه‌گذار</h3>

            <p className="text-sm leading-6 text-muted-foreground">
              شماره شبای حساب بانکی را وارد کنید تا اطلاعات صاحب حساب و وضعیت
              انتقال وجه به‌صورت خودکار استعلام شود.
            </p>
          </div>
        </div>

        <div className="my-5 border-t" />

        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2 lg:gap-8">
          <div className="flex h-full flex-col justify-center rounded-xl bg-muted/30 p-4 sm:p-5">
            <div className="mb-5 space-y-1">
              <div className="flex items-center gap-2">
                <Search className="size-4 text-primary" />
                <h4 className="text-sm font-semibold">استعلام شماره شبا</h4>
              </div>

              <p className="text-xs leading-6 text-muted-foreground">
                شماره شبای ۲۶ کاراکتری حساب خود را وارد کنید.
              </p>
            </div>

            <div className="space-y-4">
              <Controller
                name="bank.iban"
                control={control}
                render={({ field, fieldState }) => (
                  <Field>
                    <FieldLabel>شماره شبای بانکی</FieldLabel>

                    <div className="relative">
                      <Input
                        {...field}
                        value={field.value ?? ""}
                        onChange={(e) => handleIbanChange(e.target.value)}
                        placeholder="IR12 3456 7890 1234 5678 9012 34"
                        dir="ltr"
                        inputMode="text"
                        autoComplete="off"
                        maxLength={32}
                        className="h-12 bg-background pl-12 text-left font-mono text-sm tracking-wider"
                        disabled={isChecking}
                        aria-invalid={Boolean(fieldState.error)}
                      />

                      <Landmark className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
                    </div>

                    {fieldState.error && (
                      <p className="text-xs text-destructive">
                        {fieldState.error.message}
                      </p>
                    )}
                  </Field>
                )}
              />

              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-muted-foreground">
                  شبا باید با IR شروع شود و ۲۴ رقم داشته باشد.
                </p>

                <span
                  dir="ltr"
                  className={`shrink-0 text-xs font-medium tabular-nums ${
                    hasValidIbanFormat
                      ? "text-emerald-600"
                      : "text-muted-foreground"
                  }`}
                >
                  {normalizedIban.length} / 26
                </span>
              </div>

              <Button
                type="button"
                onClick={handleInquiry}
                disabled={!hasValidIbanFormat || isChecking}
                className="h-11 w-full gap-2"
              >
                {isChecking ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    در حال استعلام...
                  </>
                ) : hasBankInfo ? (
                  <>
                    <RefreshCw className="size-4" />
                    استعلام مجدد
                  </>
                ) : (
                  <>
                    <Search className="size-4" />
                    استعلام اطلاعات حساب
                  </>
                )}
              </Button>

              {error && (
                <p className="text-sm leading-6 text-destructive">
                  {error.message || "استعلام اطلاعات بانکی ناموفق بود."}
                </p>
              )}
            </div>
          </div>

          <div className="flex min-w-0 flex-col items-center justify-center gap-4">
            {hasBankInfo ? (
              <>
                <div className="flex w-full items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold">نتیجه استعلام بانکی</h4>

                  <Badge
                    variant="outline"
                    className="gap-1 border-emerald-500/20 text-emerald-600"
                  >
                    <ShieldCheck className="size-3.5" />
                    استعلام موفق
                  </Badge>
                </div>

                <BankCard
                  bankName={bankValues?.bankName}
                  name={bankValues?.name}
                  iban={bankValues?.iban}
                  isTransferable={bankValues?.isTransferable}
                />
              </>
            ) : (
              <div className="flex min-h-[260px] w-full flex-col items-center justify-center gap-4 rounded-xl border border-dashed bg-muted/10 p-6 text-center">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Landmark className="size-7" />
                </div>

                <div className="max-w-[280px] space-y-2">
                  <p className="text-sm font-semibold">اطلاعات حساب بانکی</p>

                  <p className="text-xs leading-6 text-muted-foreground">
                    پس از وارد کردن شماره شبا و استعلام موفق، نام صاحب حساب، نام
                    بانک و وضعیت انتقال وجه در این قسمت نمایش داده می‌شود.
                  </p>
                </div>

                <Badge variant="outline">در انتظار استعلام</Badge>
              </div>
            )}
          </div>
        </div>
      </Card>

      <UserFormActions
        onPrevious={onPrevious}
        onNext={handleNext}
        isLoading={isSubmitting || isChecking}
        isActionDisabled={!hasBankInfo}
        nextLabel="مرحله بعد"
      />
    </div>
  );
}
