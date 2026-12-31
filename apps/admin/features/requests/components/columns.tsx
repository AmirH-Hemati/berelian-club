"use client";

import type { ColumnDef } from "@tanstack/react-table";
import type { RequestType } from "@repo/schema";

import { StatusBadge } from "@repo/ui";

import { CalendarDays } from "lucide-react";

import { formatDate } from "@/utils/helper";


import { RequestActions } from "./RequestActions";
import { ReceptionInfo } from "./ReceptionInfo";

import Typebadge from "./Typebadge";
import { UserInfo } from "@/features/users/components/UserInfo";

export const columns: ColumnDef<RequestType>[] = [
  {
    accessorKey: "investor",
    header: "اطلاعات کاربر",
    cell: ({ row }) => <UserInfo user={row.original.investor} />,
  },

  {
    accessorKey: "type",
    header: "نوع درخواست",
    cell: ({ row }) => <Typebadge type={row.original.type} />,
  },

  {
    accessorKey: "createdAt",
    header: "تاریخ ثبت",
    cell: ({ row }) => (
      <div className="flex items-center gap-2 whitespace-nowrap text-200 font-medium text-foreground">
        <CalendarDays className="size-4 text-muted-foreground" />

        {formatDate(row.original.createdAt)}
      </div>
    ),
  },

  {
    accessorKey: "assignedTo",
    header: "مسئول پیگیری",
    cell: ({ row }) => <ReceptionInfo user={row.original.assignedTo} />,
  },

  {
    accessorKey: "status",
    header: "وضعیت درخواست",
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },

  {
    id: "actions",
    header: "عملیات",
    cell: ({ row }) => <RequestActions request={row.original} />,
  },
];
