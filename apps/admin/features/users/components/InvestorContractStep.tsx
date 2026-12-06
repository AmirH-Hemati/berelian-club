"use client";

import { useRef, useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import {
  FileText,
  UploadCloud,
  X,
  FileCheck2,
  CalendarDays,
} from "lucide-react";

import CustomDatePicker from "@/components/CustomDatePicker";
import {
  Input,
  Button,
  Field,
  FieldLabel,
  FieldError,
  SectionTitle,
} from "@repo/ui";

import type { CreateUserInputTypes } from "@repo/schema";
import UserFormActions from "./UserFormActions";

type Props = {
  onPrevious: () => void;
  onNext: () => void;
};

const CONTRACT_FIELDS = ["contract.startDate", "contract.endDate"] as const;

export default function InvestorContractStep({ onPrevious, onNext }: Props) {
  const { control, trigger } = useFormContext<CreateUserInputTypes>();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState("");

  const handleNext = async () => {
    const isValid = await trigger(CONTRACT_FIELDS);

    if (!isValid) return;

    onNext();
  };

  return (
    <div className="space-y-6">
      {/* Contract Information */}
      <div className="rounded-xl border bg-card p-5 sm:p-6">
        {/* Header */}
        <div className="border-b pb-5">
          <SectionTitle
            icon={<FileText className="size-5" />}
            title="اطلاعات قرارداد سرمایه‌گذار"
          />

          <p className="mt-2 text-sm text-muted-foreground">
            تاریخ اعتبار قرارداد را مشخص کنید و فایل قرارداد امضاشده را بارگذاری
            کنید.
          </p>
        </div>

        <div className="space-y-7 pt-6">
          {/* Contract dates */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <CalendarDays className="size-4 text-muted-foreground" />
              <h4 className="text-sm font-medium">مدت اعتبار قرارداد</h4>
            </div>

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
          </section>

          {/* Contract file
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <FileCheck2 className="size-4 text-muted-foreground" />
              <h4 className="text-sm font-medium">فایل قرارداد</h4>
            </div>

            <Controller
              control={control}
              name="contract.contractFile"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel className="text-sm font-normal text-muted-foreground">
                    فایل قرارداد امضاشده را انتخاب کنید.
                  </FieldLabel>

                  <Input
                    ref={(element) => {
                      fileInputRef.current = element;
                      field.ref(element);
                    }}
                    type="file"
                    accept=".pdf,application/pdf"
                    className="hidden"
                    onBlur={field.onBlur}
                    onChange={(event) => {
                      const file = event.target.files?.[0];

                      if (!file) return;

                      field.onChange(file);
                      setFileName(file.name);
                    }}
                  />

                  {field.value ? (
                    <div className="flex items-center justify-between gap-3 rounded-xl border bg-muted/30 p-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <FileCheck2 className="size-5" />
                        </div>

                        <div className="min-w-0 space-y-1">
                          <p className="truncate text-sm font-medium">
                            {fileName || field.value?.name}
                          </p>

                          <p className="text-xs text-muted-foreground">
                            فایل قرارداد انتخاب شده است
                          </p>
                        </div>
                      </div>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-8 shrink-0 text-muted-foreground hover:text-destructive"
                        onClick={() => {
                          field.onChange(null);
                          setFileName("");

                          if (fileInputRef.current) {
                            fileInputRef.current.value = "";
                          }
                        }}
                        aria-label="حذف فایل قرارداد"
                      >
                        <X className="size-4" />
                      </Button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex w-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-muted/20 px-4 py-8 text-center transition-colors hover:border-primary/50 hover:bg-primary/5"
                    >
                      <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <UploadCloud className="size-6" />
                      </div>

                      <div className="space-y-1">
                        <p className="text-sm font-medium">
                          انتخاب فایل قرارداد
                        </p>

                        <p className="text-xs text-muted-foreground">
                          برای بارگذاری فایل PDF کلیک کنید
                        </p>
                      </div>
                    </button>
                  )}

                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </section> */}
        </div>
      </div>

      {/* Step Actions */}
      <UserFormActions onPrevious={onPrevious} onNext={handleNext} />
    </div>
  );
}
