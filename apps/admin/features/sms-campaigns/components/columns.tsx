"use client";

import {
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
  MessageSquareText,
  MoreHorizontal,
  Send,
  Users,
  XCircle,
} from "lucide-react";

import { formatDate } from "@/utils/helper";
import type { SmsCampaign } from "@repo/schema";
import { DeleteSmsCampaignDialog } from "./DeleteSmsCampaignDialog";

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

const roleLabels: Record<string, string> = {
  all: "همه کاربران",
  investor: "سرمایه‌گذاران",
  admin: "ادمین‌ها",
  consultant: "مشاوران",
  reception: "پذیرش",
};

const statusConfig: Record<
  string,
  { label: string; className: string; icon: typeof Clock }
> = {
  queued: {
    label: "در صف ارسال",
    className: "border-amber-200 bg-amber-50 text-amber-700",
    icon: Clock,
  },
  processing: {
    label: "در حال ارسال",
    className: "border-blue-200 bg-blue-50 text-blue-700",
    icon: Send,
  },
  completed: {
    label: "تکمیل شده",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    icon: CheckCircle2,
  },
  failed: {
    label: "ناموفق",
    className: "border-red-200 bg-red-50 text-red-700",
    icon: XCircle,
  },
};

/* -------------------------------------------------------------------------- */
/*                                   Cells                                    */
/* -------------------------------------------------------------------------- */

function TemplateCell({
  snapshot,
}: {
  snapshot: SmsCampaign["templateSnapshot"];
}) {
  return (
    <div className="flex items-start gap-3 min-w-48">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-primary/10 text-primary">
        <MessageSquareText className="size-5" />
      </div>
      <div className="flex-1">
        <p className=" text-200 font-semibold text-foreground">
          {snapshot?.name || "بدون نام"}
        </p>
        <p className="mt-1 line-clamp-2 whitespace-pre-wrap text-100 text-muted-foreground">
          {snapshot?.content || "—"}
        </p>
      </div>
    </div>
  );
}

function RoleCell({ role }: { role: string }) {
  return (
    <Badge variant="outline" className="gap-1 px-2 py-0.5 text-100">
      <Users className="size-3" />
      {roleLabels[role] ?? role}
    </Badge>
  );
}

function StatusCell({ status }: { status: string }) {
  const config = statusConfig[status] ?? {
    label: status,
    className: "border-border bg-muted text-muted-foreground",
    icon: AlertCircle,
  };
  const Icon = config.icon;

  return (
    <Badge
      variant="outline"
      className={`gap-1 px-2 py-0.5 text-100 ${config.className}`}
    >
      <Icon className="size-3" />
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

        <DropdownMenuItem className="flex cursor-pointer items-center gap-2">
          <Eye className="size-4" />
          مشاهده جزئیات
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

/* -------------------------------------------------------------------------- */
/*                                  Columns                                   */
/* -------------------------------------------------------------------------- */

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
    accessorKey: "status",
    header: "وضعیت",
    cell: ({ row }) => <StatusCell status={row.original.status} />,
  },

  {
    accessorKey: "createdAt",
    header: "تاریخ ایجاد",
    cell: ({ row }) => (
      <div className="flex items-center gap-2 whitespace-nowrap text-xs font-medium text-foreground">
        <CalendarDays className="size-4 text-muted-foreground" />
        {formatDate(row.original.createdAt)}
      </div>
    ),
  },
  {
    id: "actions",
    header: "عملیات",
    cell: ({ row }) => <CampaignActions campaign={row.original} />,
  },
];
