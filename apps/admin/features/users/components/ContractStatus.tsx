"use client";

import type { UserType } from "@repo/schema";
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Progress,
} from "@repo/ui";
import {
  FileCheck,
  CalendarDays,
  Clock3,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { formatDate } from "@/utils/helper";

type Props = {
  user: UserType;
};

const CONTRACT_STATUS_META = {
  not_started: {
    label: "شروع نشده",
    icon: Clock3,
    className: "border-amber-500/20 bg-amber-500/10 text-amber-600",
  },
  active: {
    label: "فعال",
    icon: CheckCircle2,
    className: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600",
  },
  expired: {
    label: "منقضی شده",
    icon: AlertCircle,
    className: "border-destructive/20 bg-destructive/10 text-destructive",
  },
};

export default function ContractStatus({ user }: Props) {
  const contract = user.contract;

  if (!contract) {
    return (
      <Card className="overflow-hidden shadow-none">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2   text-200   font-semibold">
            <FileCheck className="size-4 text-primary" />
            وضعیت قرارداد
          </CardTitle>
        </CardHeader>

        <CardContent>
          <div className="flex flex-col items-center justify-center gap-2 rounded-xl bg-muted/30 px-4 py-8 text-center">
            <AlertCircle className="size-8 text-muted-foreground" />
            <p className="  text-200   font-medium">قراردادی ثبت نشده است</p>
            <p className="  text-100   text-muted-foreground">
              برای این کاربر اطلاعات قراردادی وجود ندارد.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const isActive = contract.status === "active";
  const progress = Math.min(100, Math.max(0, contract.contractProgress ?? 0));
  const remainingDays = contract.contractDaysRemaining ?? 0;

  const statusMeta =
    CONTRACT_STATUS_META[contract.status as keyof typeof CONTRACT_STATUS_META];
  const StatusIcon = statusMeta.icon;

  return (
    <Card className="overflow-hidden shadow-none">
      <CardHeader className="flex flex-row items-center justify-between gap-3 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <FileCheck className="size-[18px]" />
          </div>

          <div className="space-y-0.5">
            <CardTitle className="  text-200   font-semibold">
              وضعیت قرارداد
            </CardTitle>
            <p className="  text-100   text-muted-foreground">
              خلاصه وضعیت و مدت اعتبار قرارداد
            </p>
          </div>
        </div>
        <Badge
          variant="outline"
          className={`gap-1.5 border ${statusMeta.className}`}
        >
          <StatusIcon className="size-3.5" />
          {statusMeta.label}
        </Badge>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Contract Dates */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-muted/40 p-3">
            <div className="mb-2 flex items-center gap-1.5 text-muted-foreground">
              <CalendarDays className="size-3.5" />
              <span className="  text-100  ">تاریخ شروع</span>
            </div>

            <p className="  text-200   font-semibold">
              {contract.startDate ? formatDate(contract.startDate) : "—"}
            </p>
          </div>

          <div className="rounded-xl bg-muted/40 p-3">
            <div className="mb-2 flex items-center gap-1.5 text-muted-foreground">
              <CalendarDays className="size-3.5" />
              <span className="  text-100  ">تاریخ پایان</span>
            </div>

            <p className="  text-200   font-semibold">
              {contract.endDate ? formatDate(contract.endDate) : "—"}
            </p>
          </div>
        </div>

        {/* Progress */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="  text-200   font-medium">پیشرفت قرارداد</span>

            <span className="  text-200   font-bold tabular-nums text-primary">
              {progress}٪
            </span>
          </div>

          <Progress value={progress} className="h-2.5" />

          <div className="flex items-center justify-between   text-100   text-muted-foreground">
            <span>شروع قرارداد</span>
            <span>پایان قرارداد</span>
          </div>
        </div>

        {/* Remaining Days */}
        <div
          className={`flex items-center justify-between gap-3 rounded-xl p-3 ${
            isActive ? "bg-emerald-500/5" : "bg-muted/50"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`flex size-9 items-center justify-center rounded-lg ${
                isActive
                  ? "bg-emerald-500/10 text-emerald-600"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              <Clock3 className="size-4" />
            </div>

            <div className="space-y-0.5">
              <p className="  text-100   text-muted-foreground">
                {isActive ? "زمان باقی‌مانده" : "وضعیت زمان قرارداد"}
              </p>
              <p className="  text-200   font-semibold">
                {isActive
                  ? remainingDays > 0
                    ? "تا پایان قرارداد"
                    : "در انتظار تمدید"
                  : "قرارداد غیرفعال"}
              </p>
            </div>
          </div>

          {isActive && (
            <div className="text-left">
              <p className="text-xl font-bold tabular-nums text-emerald-600">
                {remainingDays}
              </p>
              <p className="text-[11px] text-muted-foreground">
                روز باقی‌مانده
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
