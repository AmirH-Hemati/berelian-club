"use client";

import type { ColumnDef } from "@tanstack/react-table";

import { Avatar, AvatarFallback, Badge } from "@repo/ui";

import { CalendarDays, CalendarCheck, Clock } from "lucide-react";
import { Contract } from "../types/contract.types";
import { formatDate } from "@/utils/helper";

// ==============================
// User Info
// ==============================

function ContractUserInfo({ user }: { user: Contract["user"] }) {
  const fullName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    "کاربر ناشناس";

  const initials =
    `${user?.firstName?.[0] ?? ""}${user?.lastName?.[0] ?? ""}` || "?";

  return (
    <div className="flex min-w-44 items-center gap-3">
      <Avatar className="size-10 rounded-xl border border-border">
        <AvatarFallback className="rounded-xl bg-primary/10 text-100 font-bold text-primary">
          {initials}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0">
        <p className="truncate text-200 font-semibold text-foreground">
          {fullName}
        </p>

        <p dir="ltr" className="mt-1 text-right text-100 text-muted-foreground">
          {user?.phoneNumber || "شماره ثبت نشده"}
        </p>
      </div>
    </div>
  );
}

// ==============================
// Contract Status
// ==============================

function ContractStatusBadge({ status }: { status: string }) {
  switch (status) {
    case "active":
      return (
        <Badge className="border-green-200 bg-green-100 text-green-700 hover:bg-green-100 dark:border-green-800 dark:bg-green-950 dark:text-green-400">
          فعال
        </Badge>
      );

    case "expired":
      return (
        <Badge className="border-red-200 bg-red-100 text-red-700 hover:bg-red-100 dark:border-red-800 dark:bg-red-950 dark:text-red-400">
          منقضی شده
        </Badge>
      );

    case "pending":
      return (
        <Badge className="border-yellow-200 bg-yellow-100 text-yellow-700 hover:bg-yellow-100 dark:border-yellow-800 dark:bg-yellow-950 dark:text-yellow-400">
          در انتظار
        </Badge>
      );

    default:
      return <Badge variant="outline">{status || "نامشخص"}</Badge>;
  }
}

// ==============================
// Columns
// ==============================

export const columns: ColumnDef<any>[] = [
  {
    accessorKey: "user",
    header: "اطلاعات صاحب قرارداد",

    cell: ({ row }) => <ContractUserInfo user={row.original.user} />,
  },

  {
    accessorKey: "startDate",
    header: "شروع قرارداد",

    cell: ({ row }) => (
      <div className="flex items-center gap-2 text-200 font-medium">
        <CalendarDays className="size-4 text-muted-foreground" />

        <span>{formatDate(row?.original?.startDate) || "—"}</span>
      </div>
    ),
  },

  {
    accessorKey: "endDate",
    header: "پایان قرارداد",

    cell: ({ row }) => (
      <div className="flex items-center gap-2 text-200 font-medium">
        <CalendarCheck className="size-4 text-muted-foreground" />

        <span>{formatDate(row?.original?.endDate) || "—"}</span>
      </div>
    ),
  },

  {
    accessorKey: "status",
    header: "وضعیت قرارداد",

    cell: ({ row }) => <ContractStatusBadge status={row.original.status} />,
  },

  {
    accessorKey: "contractDaysRemaining",
    header: "روزهای باقی‌مانده",

    cell: ({ row }) => {
      const days = row.original.contractDaysRemaining;

      return (
        <div className="flex items-center gap-2">
          <Clock className="size-4 text-muted-foreground" />

          <span
            className={
              days <= 0
                ? "text-200 font-medium text-destructive"
                : "text-200 font-medium text-foreground"
            }
          >
            {days} روز
          </span>
        </div>
      );
    },
  },
];
