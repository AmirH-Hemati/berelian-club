"use client";

import { formatDate } from "@/utils/helper";
import type { UserType } from "@repo/schema";
import { Badge, Separator, SectionTitle, InfoItem, cn } from "@repo/ui";

import {
  UserRound,
  Mail,
  Phone,
  IdCard,
  CalendarDays,
  FileSignature,
  CalendarClock,
  CheckCircle,
  Clock,
  XCircle,
  CreditCard,
  Landmark,
  ShieldCheck,
} from "lucide-react";

type Props = {
  user: UserType;
};

function ContractStatus({ status }: { status: string }) {
  const config: Record<
    string,
    { label: string; className: string; icon: typeof CheckCircle }
  > = {
    active: {
      label: "فعال",
      className: "bg-emerald-500/10 text-emerald-600",
      icon: CheckCircle,
    },
    expired: {
      label: "منقضی",
      className: "bg-amber-500/10 text-amber-600",
      icon: Clock,
    },
    terminated: {
      label: "فسخ‌شده",
      className: "bg-destructive/10 text-destructive",
      icon: XCircle,
    },
  };

  const item = config[status] ?? {
    label: "پیش‌نویس",
    className: "bg-muted text-muted-foreground",
    icon: Clock,
  };

  const Icon = item.icon;

  return (
    <Badge
      variant="secondary"
      className={cn("gap-1.5 border-0 px-2.5 py-1", item.className)}
    >
      <Icon className="size-3.5" />
      {item.label}
    </Badge>
  );
}

function formatCardNumber(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

export default function AccountInformation({ user }: Props) {
  const isInvestor = user.role === "investor";

  return (
    <div className="space-y-5">
      {/* Identity Information */}
      <section className="space-y-4">
        <SectionTitle
          icon={<UserRound className="size-5" />}
          title="اطلاعات هویتی"
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <InfoItem
            icon={<UserRound className="size-4" />}
            label="نام و نام خانوادگی"
            value={`${user.firstName} ${user.lastName}`}
          />

          <InfoItem
            icon={<IdCard className="size-4" />}
            label="کد ملی"
            value={user.nationalCode}
          />

          <InfoItem
            icon={<CalendarDays className="size-4" />}
            label="تاریخ تولد"
            value={user.birthDate ? formatDate(user.birthDate) : undefined}
          />

          <InfoItem
            icon={<Phone className="size-4" />}
            label="شماره موبایل"
            value={user.phoneNumber}
          />

          <InfoItem
            icon={<Mail className="size-4" />}
            label="آدرس ایمیل"
            value={user.email}
          />
        </div>
      </section>

      {/* Contract Information */}
      {isInvestor && user.contract && (
        <>
          <Separator />

          <section className="space-y-4">
            <SectionTitle
              icon={<FileSignature className="size-5" />}
              title="اطلاعات قرارداد"
            />

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <InfoItem
                icon={<CalendarDays className="size-4" />}
                label="تاریخ شروع قرارداد"
                value={formatDate(
                  user?.contract?.startDate ? user?.contract?.startDate : "",
                )}
              />

              <InfoItem
                icon={<CalendarClock className="size-4" />}
                label="تاریخ پایان قرارداد"
                value={formatDate(
                  user?.contract?.endDate ? user?.contract?.endDate : "",
                )}
              />

              <InfoItem
                icon={<Clock className="size-4" />}
                label="روزهای باقی‌مانده"
                value={
                  user.contract.contractDaysRemaining != null
                    ? `${user.contract.contractDaysRemaining} روز`
                    : undefined
                }
              />

              <InfoItem
                icon={<CheckCircle className="size-4" />}
                label="وضعیت قرارداد"
                value={<ContractStatus status={user.contract.status} />}
              />
            </div>
          </section>
        </>
      )}

      {/* Bank Information */}
      {isInvestor && user.bank && (
        <>
          <Separator />

          <section className="space-y-4">
            <SectionTitle
              icon={<Landmark className="size-5" />}
              title="اطلاعات بانکی"
            />

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <InfoItem
                icon={<UserRound className="size-4" />}
                label="صاحب حساب"
                value={user.bank.name}
              />

              <InfoItem
                icon={<Landmark className="size-4" />}
                label="نام بانک"
                value={user.bank.bankName}
              />

              <InfoItem
                icon={<CreditCard className="size-4" />}
                label="شماره شبا"
                value={user.bank.iban}
              />

              <InfoItem
                icon={<ShieldCheck className="size-4" />}
                label="وضعیت انتقال وجه"
                value={
                  typeof user.bank.isTransferable === "boolean"
                    ? user.bank.isTransferable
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
  );
}
