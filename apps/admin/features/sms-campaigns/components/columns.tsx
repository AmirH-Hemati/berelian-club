"use client";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@repo/ui";
import type { ColumnDef } from "@tanstack/react-table";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  LoaderCircle,
  MessageSquareText,
  MoreHorizontal,
  Users,
  UserRound,
  XCircle,
} from "lucide-react";

import { formatDate } from "@/utils/helper";
import type { SmsCampaign } from "@repo/schema";
import { DeleteSmsCampaignDialog } from "./DeleteSmsCampaignDialog";
import Link from "next/link";

const roleLabels: Record<string, string> = {
  investor: "سرمایه‌گذاران",
  admin: "ادمین‌ها",
  consultant: "مشاوران",
  reception: "پذیرش",
};

const statusConfig: Record<
  string,
  {
    label: string;
    className: string;
    icon: typeof Clock;
  }
> = {
  queued: {
    label: "در انتظار ارسال",
    className: "border-amber-200 bg-amber-50 text-amber-700",
    icon: Clock,
  },
  processing: {
    label: "در حال پردازش",
    className: "border-blue-200 bg-blue-50 text-blue-700",
    icon: LoaderCircle,
  },
  sent: {
    label: "ارسال شده",
    className: "border-sky-200 bg-sky-50 text-sky-700",
    icon: CheckCircle2,
  },
  failed: {
    label: "ناموفق",
    className: "border-red-200 bg-red-50 text-red-700",
    icon: XCircle,
  },
  delivered: {
    label: "تحویل داده شده",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    icon: CheckCircle2,
  },
};
function TemplateCell({
  snapshot,
}: {
  snapshot: SmsCampaign["templateSnapshot"];
}) {
  return (
    <div className="flex min-w-48 items-center gap-2.5 py-1">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-primary/10 text-primary">
        <MessageSquareText className="size-4" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate   text-100   font-semibold text-foreground">
          {snapshot?.name || "بدون نام"}
        </p>
        <p className="mt-0.5 line-clamp-1 text-100 leading-4 text-muted-foreground max-w-[280px] truncate  ">
          {snapshot?.content || "بدون متن"}
        </p>
      </div>
    </div>
  );
}

function CreatorCell({ createdBy }: { createdBy: unknown }) {
  const creator =
    createdBy && typeof createdBy === "object"
      ? (createdBy as {
          firstName?: string;
          lastName?: string;
          photo?: string;
          email?: string;
        })
      : null;

  const fullName =
    [creator?.firstName, creator?.lastName].filter(Boolean).join(" ") ||
    creator?.email ||
    "کاربر ناشناس";

  const initials =
    `${creator?.firstName?.[0] ?? ""}${creator?.lastName?.[0] ?? ""}` || "?";

  const imageUrl = creator?.photo
    ? `${process.env.NEXT_PUBLIC_API_URL}/images/users/${creator.photo}`
    : undefined;

  return (
    <div className="flex min-w-36 items-center gap-2.5 py-1">
      <Avatar className="size-9 shrink-0 rounded-xl border border-border">
        <AvatarImage src={imageUrl} />
        <AvatarFallback className="rounded-xl bg-primary/10 text-100 font-bold text-primary">
          {initials}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0">
        <p className="truncate text-100 font-semibold text-foreground">
          {fullName}
        </p>
        <p className="mt-0.5 text-100 text-muted-foreground">
          ایجادکننده کمپین
        </p>
      </div>
    </div>
  );
}

function CampaignDates({
  createdAt,
  completedAt,
}: {
  createdAt: SmsCampaign["createdAt"];
  completedAt?: SmsCampaign["completedAt"];
}) {
  return (
    <div className="flex min-w-36 flex-col gap-1 py-1">
      <div className="flex items-center gap-1.5 whitespace-nowrap">
        <CalendarDays className="size-3 shrink-0 text-muted-foreground" />
        <span className="text-100 text-muted-foreground">ایجاد:</span>
        <span className="text-100 font-medium text-foreground">
          {createdAt ? formatDate(createdAt) : "—"}
        </span>
      </div>

      <div className="flex items-center gap-1.5 whitespace-nowrap">
        <CheckCircle2 className="size-3 shrink-0 text-muted-foreground" />
        <span className="text-100 text-muted-foreground">تکمیل:</span>
        <span className="text-100 font-medium text-foreground">
          {completedAt ? formatDate(completedAt) : "—"}
        </span>
      </div>
    </div>
  );
}

function RoleCell({ role }: { role: string }) {
  return (
    <Badge variant="outline" className="gap-1.5 px-2.5 py-1   text-100  ">
      <Users className="size-3" />
      {roleLabels[role] ?? role}
    </Badge>
  );
}

function StatusCell({ status }: { status: string }) {
  const config = statusConfig[status] ?? {
    label: "نامشخص",
    className: "border-border bg-muted text-muted-foreground",
    icon: AlertCircle,
  };
  const Icon = config.icon;

  return (
    <Badge
      variant="outline"
      className={`gap-1.5 whitespace-nowrap px-2.5 py-1   text-100   font-medium ${config.className}`}
    >
      <Icon
        className={`size-3.5 ${status === "processing" ? "animate-spin" : ""}`}
      />
      {config.label}
    </Badge>
  );
}

function CampaignActions({ campaign }: { campaign: SmsCampaign }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-9 rounded-lg"
          aria-label="عملیات کمپین"
        >
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>عملیات کمپین</DropdownMenuLabel>
        <DropdownMenuSeparator />

        <DropdownMenuItem asChild>
          <Link
            href={`/smsCampaigns/${campaign._id}`}
            className="flex w-full cursor-pointer items-center"
          >
            <Eye className="ml-2 size-4" />
            مشاهده جزئیات
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem className="flex cursor-pointer items-center gap-2">
          <FileText className="size-4" />
          مشاهده قالب
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem variant="destructive" asChild>
          <DeleteSmsCampaignDialog campaignId={campaign._id} />
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export const columns: ColumnDef<SmsCampaign>[] = [
  {
    accessorKey: "templateSnapshot",
    header: "قالب پیامک",
    cell: ({ row }) => (
      <TemplateCell snapshot={row.original.templateSnapshot} />
    ),
  },
  {
    accessorKey: "recipientRole",
    header: "مخاطبان",
    cell: ({ row }) => <RoleCell role={row.original.recipientRole} />,
  },
  {
    accessorKey: "createdBy",
    header: "ایجادکننده",
    cell: ({ row }) => <CreatorCell createdBy={row.original.createdBy} />,
  },
  {
    accessorKey: "status",
    header: "وضعیت",
    cell: ({ row }) => <StatusCell status={row.original.status} />,
  },
  {
    id: "dates",
    header: "تاریخ‌ها",
    cell: ({ row }) => (
      <CampaignDates
        createdAt={row.original.createdAt}
        completedAt={row.original.completedAt}
      />
    ),
  },
  {
    id: "actions",
    header: "عملیات",
    cell: ({ row }) => <CampaignActions campaign={row.original} />,
  },
];
