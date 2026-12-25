"use client";

import { useFormContext } from "react-hook-form";
import { FileText } from "lucide-react";
import { SectionTitle } from "@repo/ui";

import CustomDatePicker from "@/components/CustomDatePicker";
import type { CreateUserInputTypes } from "@repo/schema";
import UserFormActions from "./UserFormActions";

type Props = {
  onPrevious: () => void;
  onNext: () => void;
};

const CONTRACT_FIELDS = ["contract.startDate", "contract.endDate"] as const;

export default function InvestorContractStep({ onPrevious, onNext }: Props) {
  const { control, trigger } = useFormContext<CreateUserInputTypes>();

  const handleNext = async () => {
    if (await trigger(CONTRACT_FIELDS)) {
      onNext();
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-5 rounded-xl border bg-card p-5 sm:p-6">
        <SectionTitle
          icon={<FileText className="size-5" />}
          title="اطلاعات قرارداد سرمایه‌گذار"
        />

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <CustomDatePicker
            control={control}
            name="contract.startDate"
            label="تاریخ شروع قرارداد"
          />

          <CustomDatePicker
            control={control}
            name="contract.endDate"
            label="تاریخ پایان قرارداد"
          />
        </div>
      </div>

      <UserFormActions onPrevious={onPrevious} onNext={handleNext} />
    </div>
  );
}
