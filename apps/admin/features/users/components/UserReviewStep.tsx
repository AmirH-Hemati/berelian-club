"use client";
import {
  BadgeCheck,
  Banknote,
  CalendarDays,
  Check,
  FileSignature,
  Mail,
  Pencil,
  Phone,
  ShieldCheck,
  UserCog,
  User as UserIcon,
  Info,
  IdCard,
} from "lucide-react";

import { Button, Separator, SectionTitle, InfoItem } from "@repo/ui";

import { useFormContext, useWatch } from "react-hook-form";

import type { CreateUserInputTypes } from "@repo/schema";
import UserFormActions from "./UserFormActions";

const ROLE_LABELS: Record<CreateUserInputTypes["role"], string> = {
  admin: "ادمین",
  investor: "سرمایه‌گذار",
  reception: "پذیرش",
  consultant: "مشاور",
};

const PERMISSION_ROLES = ["reception", "consultant"] as const;

type Props = {
  onPrevious: () => void;
  onEditStep: (step: number) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  isEditSession: boolean;
};

type ReviewSectionHeaderProps = {
  icon: React.ReactNode;
  title: string;
  onEdit: () => void;
};

function ReviewSectionHeader({
  icon,
  title,
  onEdit,
}: ReviewSectionHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <SectionTitle icon={icon} title={title} />

      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onEdit}
        className="shrink-0 gap-1.5 text-muted-foreground hover:text-primary"
      >
        <Pencil className="size-3.5" />
        ویرایش
      </Button>
    </div>
  );
}

const persianDateFormatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

type PropsLtrValue = {
  value?: string | Date | null;
  mono?: boolean;
};

export default function LtrValue({ value, mono = false }: PropsLtrValue) {
  if (!value) return <span>—</span>;

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return <span>{String(value)}</span>;
  }

  const formattedDate = persianDateFormatter.format(date);

  return (
    <span dir="ltr" className={mono ? "font-mono" : ""}>
      {formattedDate}
    </span>
  );
}

export function UserReviewStep({
  onPrevious,
  onEditStep,
  onSubmit,
  isSubmitting,
  isEditSession,
}: Props) {
  const form = useFormContext<CreateUserInputTypes>();

  const values = useWatch({
    control: form.control,
  }) as CreateUserInputTypes;

  const role = values.role;
  const isInvestor = role === "investor";

  const needsPermissions = PERMISSION_ROLES.includes(
    role as (typeof PERMISSION_ROLES)[number],
  );

  const permissions = values.permissions ?? [];

  return (
    <div className="space-y-5">
      {/* Main review container */}
      <div className="rounded-2xl border bg-card p-4 sm:p-6">
        {/* Page header */}
        <div className="flex items-start gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <BadgeCheck className="size-6" />
          </div>

          <div className="min-w-0 space-y-1">
            <h3 className="font-semibold">بازبینی نهایی اطلاعات</h3>

            <p className="  text-200   leading-6 text-muted-foreground">
              اطلاعات ثبت‌شده را بررسی کنید. در صورت نیاز می‌توانید هر بخش را
              پیش از ثبت نهایی ویرایش کنید.
            </p>
          </div>
        </div>

        <Separator className="my-6" />

        {/* Identity information */}
        <section className="space-y-5">
          <ReviewSectionHeader
            icon={<UserIcon className="size-5" />}
            title="اطلاعات هویتی"
            onEdit={() => onEditStep(1)}
          />

          <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
            <InfoItem
              icon={<UserIcon className="size-4" />}
              label="نام"
              value={values.firstName}
            />

            <InfoItem
              icon={<UserIcon className="size-4" />}
              label="نام خانوادگی"
              value={values.lastName}
            />

            <InfoItem
              icon={<Phone className="size-4" />}
              label="تلفن همراه"
              value={<LtrValue value={values.phoneNumber} mono />}
            />

            <InfoItem
              icon={<IdCard className="size-4" />}
              label="کد ملی"
              value={<LtrValue value={values.nationalCode} mono />}
            />

            <InfoItem
              icon={<Mail className="size-4" />}
              label="ایمیل"
              value={<LtrValue value={values.email} />}
            />

            <InfoItem
              icon={<CalendarDays className="size-4" />}
              label="تاریخ تولد"
              value={<LtrValue value={values.birthDate} mono />}
            />

            <InfoItem
              icon={<UserCog className="size-4" />}
              label="نقش کاربری"
              value={ROLE_LABELS[role]}
            />
          </div>
        </section>

        {/* Permissions */}
        {needsPermissions && (
          <>
            <Separator className="my-6" />

            <section className="space-y-4">
              <ReviewSectionHeader
                icon={<ShieldCheck className="size-5" />}
                title="سطح دسترسی"
                onEdit={() => onEditStep(2)}
              />

              <div className="flex flex-wrap gap-2">
                {permissions.length > 0 ? (
                  permissions.map((permission, index) => (
                    <span
                      key={permission ?? index}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-muted px-3 py-2   text-100   font-medium text-foreground"
                    >
                      <Check className="size-3.5 text-emerald-600" />
                      {String(permission)}
                    </span>
                  ))
                ) : (
                  <p className="  text-200   text-muted-foreground">
                    دسترسی‌ای انتخاب نشده است.
                  </p>
                )}
              </div>

              <p className="  text-100   text-muted-foreground">
                {permissions.length} سطح دسترسی انتخاب شده است.
              </p>
            </section>
          </>
        )}

        {/* Contract */}
        {isInvestor && (
          <>
            <Separator className="my-6" />

            <section className="space-y-5">
              <ReviewSectionHeader
                icon={<FileSignature className="size-5" />}
                title="اطلاعات قرارداد"
                onEdit={() => onEditStep(2)}
              />

              <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
                <InfoItem
                  icon={<CalendarDays className="size-4" />}
                  label="تاریخ شروع قرارداد"
                  value={<LtrValue value={values.contract?.startDate} mono />}
                />

                <InfoItem
                  icon={<CalendarDays className="size-4" />}
                  label="تاریخ پایان قرارداد"
                  value={<LtrValue value={values.contract?.endDate} mono />}
                />
              </div>
            </section>
          </>
        )}

        {/* Bank information */}
        {isInvestor && (
          <>
            <Separator className="my-6" />

            <section className="space-y-5">
              <ReviewSectionHeader
                icon={<Banknote className="size-5" />}
                title="اطلاعات بانکی"
                onEdit={() => onEditStep(3)}
              />

              <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
                <InfoItem
                  icon={<UserIcon className="size-4" />}
                  label="نام صاحب حساب"
                  value={values.bank?.name}
                />

                <InfoItem
                  icon={<Banknote className="size-4" />}
                  label="نام بانک"
                  value={values.bank?.bankName}
                />

                <InfoItem
                  icon={<Banknote className="size-4" />}
                  label="شماره شبا"
                  value={<LtrValue value={values.bank?.iban} mono />}
                />

                <InfoItem
                  icon={<ShieldCheck className="size-4" />}
                  label="وضعیت انتقال وجه"
                  value={
                    typeof values.bank?.isTransferable === "boolean"
                      ? values.bank.isTransferable
                        ? "قابل انتقال"
                        : "غیرقابل انتقال"
                      : "نامشخص"
                  }
                />
              </div>
            </section>
          </>
        )}
      </div>

      {/* Final notice */}
      <div className="flex items-start gap-2.5 rounded-xl bg-muted/50 px-4 py-3">
        <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

        <p className="  text-100   leading-6 text-muted-foreground">
          با انتخاب گزینه{" "}
          <span className="font-semibold text-foreground">
            {isEditSession ? "ذخیره تغییرات" : "ثبت نهایی کاربر"}
          </span>
          ، اطلاعات کاربر {isEditSession ? "به‌روزرسانی" : "ثبت"} خواهد شد. پیش
          از ادامه، از صحت اطلاعات واردشده اطمینان حاصل کنید.
        </p>
      </div>

      {/* Actions */}
      <UserFormActions
        onPrevious={onPrevious}
        onSubmit={onSubmit}
        isLastStep
        isLoading={isSubmitting}
        submitLabel={isEditSession ? "ذخیره تغییرات" : "ثبت نهایی کاربر"}
      />
    </div>
  );
}
