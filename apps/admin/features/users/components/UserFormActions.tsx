"use client";

import { ArrowLeft, ArrowRight, Loader2, Check } from "lucide-react";
import { Button } from "@repo/ui";

type Props = {
  onPrevious?: () => void;
  onNext?: () => void;
  onSubmit?: () => void;

  showPrevious?: boolean;
  isFirstStep?: boolean;
  isLastStep?: boolean;
  isActionDisabled?: boolean;
  isLoading?: boolean;
  nextLabel?: string;
  submitLabel?: string;
};

export default function UserFormActions({
  onPrevious,
  onNext,
  onSubmit,
  showPrevious = true,
  isFirstStep = false,
  isLastStep = false,
  isLoading = false,
  isActionDisabled = false,
  nextLabel = "مرحله بعد",
  submitLabel = "ثبت نهایی",
}: Props) {
  const handleAction = isLastStep ? onSubmit : onNext;

  return (
    <div className="flex flex-wrap w-full items-center justify-between gap-3 border-t pt-5">
      {/* Previous */}
      <div>
        {showPrevious && !isFirstStep && (
          <Button
            type="button"
            variant="ghost"
            size="lg"
            onClick={onPrevious}
            disabled={isLoading}
            className="gap-2 text-muted-foreground hover:text-foreground"
          >
            <ArrowRight className="size-4" />
            مرحله قبل
          </Button>
        )}
      </div>

      {/* Main Action */}
      <Button
        type="button"
        size="lg"
        onClick={handleAction}
        disabled={isLoading || isActionDisabled || !handleAction}
        className="min-w-36 gap-2 shadow-sm"
      >
        {isLoading ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            {isLastStep ? "در حال ثبت..." : "در حال بررسی..."}
          </>
        ) : isLastStep ? (
          <>
            <Check className="size-4" />
            {submitLabel}
          </>
        ) : (
          <>
            {nextLabel}
            <ArrowLeft className="size-4" />
          </>
        )}
      </Button>
    </div>
  );
}
