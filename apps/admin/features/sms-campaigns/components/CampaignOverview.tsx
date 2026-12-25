"use client";

import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  MessageSquareText,
  Users,
  XCircle,
} from "lucide-react";

import { Badge, Card, CardContent } from "@repo/ui";
import { SmsCampaign } from "@repo/schema";

const statusLabels: Record<string, string> = {
  queued: "در انتظار ارسال",
  processing: "در حال پردازش",
  sent: "ارسال شده",
  failed: "ناموفق",
  delivered: "تحویل داده شده",
};

const statusVariants: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  queued: "secondary",
  processing: "outline",
  sent: "default",
  failed: "destructive",
  delivered: "default",
};

const roleLabels: Record<string, string> = {
  investor: "سرمایه‌گذار",
  admin: "مدیر",
  consultant: "مشاور",
  reception: "پذیرش",
};

const formatDate = (date?: string | Date) => {
  if (!date) return "ثبت نشده";

  return new Date(date).toLocaleString("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getCreatorName = (creator: any) => {
  if (!creator) return "نامشخص";
  if (typeof creator === "string") return creator;

  return (
    creator?.fullName ||
    [creator?.firstName, creator?.lastName].filter(Boolean).join(" ") ||
    creator?.name ||
    creator?.email ||
    "نامشخص"
  );
};

interface Props {
  campaign: SmsCampaign;
}

export function CampaignOverview({ campaign }: Props) {
  const template = campaign.templateSnapshot ?? {};
  const templateTitle = template.name || "قالب پیامک";
  const templateMessage = template.content || "";

  const stats = [
    {
      label: "کل گیرندگان",
      value: campaign.totalRecipients ?? 0,
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-50 dark:bg-blue-950/30",
    },
    {
      label: "ارسال موفق",
      value: campaign.sentCount ?? 0,
      icon: CheckCircle2,
      color: "text-green-600",
      bg: "bg-green-50 dark:bg-green-950/30",
    },
    {
      label: "ارسال ناموفق",
      value: campaign.failedCount ?? 0,
      icon: XCircle,
      color: "text-red-600",
      bg: "bg-red-50 dark:bg-red-950/30",
    },
    {
      label: "در انتظار ارسال",
      value: campaign.queuedCount ?? 0,
      icon: Clock3,
      color: "text-amber-600",
      bg: "bg-amber-50 dark:bg-amber-950/30",
    },
  ];

  return (
    <div className="space-y-5">
      {/* Campaign title */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10">
              <MessageSquareText className="size-5 text-primary" />
            </div>

            <div>
              <h1 className="text-xl font-semibold">جزئیات کمپین پیامکی</h1>
              <p className="  text-100   text-muted-foreground">
                شناسه: <span dir="ltr">{campaign._id}</span>
              </p>
            </div>
          </div>
        </div>

        <Badge variant={statusVariants[campaign.status] ?? "secondary"}>
          {statusLabels[campaign.status] ?? campaign.status}
        </Badge>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <Card key={item.label}>
              <CardContent className="flex items-center gap-3 p-4">
                <div
                  className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${item.bg}`}
                >
                  <Icon className={`size-5 ${item.color}`} />
                </div>

                <div className="min-w-0">
                  <p className="  text-100   text-muted-foreground">
                    {item.label}
                  </p>
                  <p className="text-xl font-bold tabular-nums">
                    {item.value.toLocaleString("fa-IR")}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Campaign information */}
      <Card>
        <CardContent className="grid grid-cols-1 gap-5 p-4 sm:grid-cols-2 xl:grid-cols-4">
          <InfoItem
            icon={Users}
            label="گروه گیرندگان"
            value={roleLabels[campaign.recipientRole] ?? campaign.recipientRole}
          />

          <InfoItem
            icon={CalendarDays}
            label="تاریخ ایجاد"
            value={formatDate(campaign.createdAt)}
          />

          <InfoItem
            icon={Clock3}
            label="شروع ارسال"
            value={formatDate(campaign.startedAt)}
          />

          <InfoItem
            icon={CheckCircle2}
            label="اتمام ارسال"
            value={formatDate(campaign.completedAt)}
          />

          <InfoItem
            icon={Users}
            label="ایجادکننده"
            value={getCreatorName(campaign.createdBy)}
          />

          <InfoItem icon={FileText} label="عنوان قالب" value={templateTitle} />
        </CardContent>
      </Card>

      {/* Template preview */}
      {templateMessage && (
        <Card>
          <CardContent className="space-y-3 p-4">
            <div className="flex items-center gap-2">
              <FileText className="size-4 text-primary" />
              <h2 className="  text-200   font-semibold">متن قالب پیامک</h2>
            </div>

            <div className="rounded-lg border bg-muted/30 p-3   text-200   leading-7">
              {templateMessage}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function InfoItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-start gap-2.5">
      <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted">
        <Icon className="size-4 text-muted-foreground" />
      </div>

      <div className="min-w-0">
        <p className="  text-100   text-muted-foreground">{label}</p>
        <p className="mt-1 truncate   text-200   font-medium" title={value}>
          {value}
        </p>
      </div>
    </div>
  );
}
