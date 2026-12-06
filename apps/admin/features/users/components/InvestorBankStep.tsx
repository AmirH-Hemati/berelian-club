"use client";

import {
  CreditCard,
  Search,
  Loader2,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import { Input, Button, Field, FieldLabel, Card, Badge } from "@repo/ui";

import { Controller, useFormContext, useWatch } from "react-hook-form";

import type { CreateUserInputTypes } from "@repo/schema";

import { useInquiryUserBank } from "../hooks/useInquiryUserBank";
import UserFormActions from "./UserFormActions";
import BankCard from "./BankCard";

type Props = {
  onPrevious: () => void;
  onNext: () => void;
  isSubmitting?: boolean;
};

const BANK_FIELDS = [
  "bank.cardNumber",
  "bank.accountHolderName",
  "bank.iban",
  "bank.bankName",
] as const;

export default function InvestorBankStep({
  onPrevious,
  onNext,
  isSubmitting = false,
}: Props) {
  const { control, setValue, trigger } = useFormContext<CreateUserInputTypes>();

  const { inquiryUserBankAsync, isChecking, error, resetInquiry } =
    useInquiryUserBank();

  const bankValues = useWatch({ control, name: "bank" });

  const cardNumber = bankValues?.cardNumber ?? "";
  const digits = cardNumber.replace(/\D/g, "");

  const hasBankInfo = Boolean(
    bankValues?.accountHolderName && bankValues?.iban && bankValues?.bankName,
  );

  const formatCardNumber = (value: string) =>
    value
      .replace(/\D/g, "")
      .slice(0, 16)
      .replace(/(.{4})/g, "$1 ")
      .trim();

  const handleCardChange = (value: string) => {
    const formattedValue = formatCardNumber(value);

    setValue("bank.cardNumber", formattedValue, {
      shouldDirty: true,
      shouldValidate: true,
    });

    setValue("bank.accountHolderName", "", { shouldDirty: true });
    setValue("bank.iban", "", { shouldDirty: true });
    setValue("bank.bankName", "", { shouldDirty: true });

    resetInquiry();
  };

  const handleInquiry = async () => {
    if (digits.length !== 16 || isChecking) return;

    try {
      const result = await inquiryUserBankAsync({ cardNumber: digits });

      setValue("bank.cardNumber", formatCardNumber(result.cardNumber), {
        shouldDirty: true,
        shouldValidate: true,
      });

      setValue("bank.accountHolderName", result.accountHolderName, {
        shouldDirty: true,
        shouldValidate: true,
      });

      setValue("bank.iban", result.iban, {
        shouldDirty: true,
        shouldValidate: true,
      });

      setValue("bank.bankName", result.bankName, {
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
      {/* Main bank information container */}
      <Card className="overflow-hidden p-4 shadow-none sm:p-5">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <CreditCard className="size-5" />
          </div>

          <div className="min-w-0 space-y-1">
            <h3 className="font-semibold">اطلاعات بانکی سرمایه‌گذار</h3>
            <p className="text-sm leading-6 text-muted-foreground">
              شماره کارت را وارد کنید تا اطلاعات حساب بانکی به‌صورت خودکار
              استعلام شود.
            </p>
          </div>
        </div>

        <div className="my-5 border-t" />

        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-2 lg:gap-8">
          {/* Card inquiry */}
          <div className="flex h-full flex-col justify-center rounded-xl bg-muted/30 p-4 sm:p-5">
            <div className="mb-5 space-y-1">
              <div className="flex items-center gap-2">
                <Search className="size-4 text-primary" />
                <h4 className="text-sm font-semibold">استعلام اطلاعات حساب</h4>
              </div>

              <p className="text-xs leading-6 text-muted-foreground">
                شماره کارت ۱۶ رقمی را وارد کنید تا اطلاعات بانکی دریافت شود.
              </p>
            </div>

            <div className="space-y-4">
              <Controller
                name="bank.cardNumber"
                control={control}
                render={({ field }) => (
                  <Field>
                    <FieldLabel>شماره کارت بانکی</FieldLabel>

                    <div className="relative">
                      <Input
                        {...field}
                        value={field.value ?? ""}
                        onChange={(e) => handleCardChange(e.target.value)}
                        placeholder="6037 9975 1234 5678"
                        dir="ltr"
                        inputMode="numeric"
                        maxLength={19}
                        className="h-12 bg-background pl-12 text-left font-mono text-base tracking-wider"
                        disabled={isChecking}
                      />

                      <CreditCard className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
                    </div>
                  </Field>
                )}
              />

              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">
                  شماره کارت باید شامل ۱۶ رقم باشد.
                </p>

                <span
                  dir="ltr"
                  className={`text-xs font-medium tabular-nums ${
                    digits.length === 16
                      ? "text-emerald-600"
                      : "text-muted-foreground"
                  }`}
                >
                  {digits.length} / 16
                </span>
              </div>

              <Button
                type="button"
                onClick={handleInquiry}
                disabled={digits.length !== 16 || isChecking}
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
                    استعلام اطلاعات بانکی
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

          {/* Bank card preview */}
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
                  cardNumber={bankValues?.cardNumber}
                  accountHolderName={bankValues?.accountHolderName}
                  iban={bankValues?.iban}
                />
              </>
            ) : (
              <div className="flex min-h-[230px] w-full max-w-[370px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-muted/10 p-6 text-center">
                <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                  <CreditCard className="size-6 text-muted-foreground/60" />
                </div>

                <div className="space-y-1">
                  <p className="text-sm font-medium">پیش‌نمایش کارت بانکی</p>

                  <p className="text-xs leading-6 text-muted-foreground">
                    پس از استعلام موفق، اطلاعات حساب بانکی در این قسمت نمایش
                    داده می‌شود.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Actions */}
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
