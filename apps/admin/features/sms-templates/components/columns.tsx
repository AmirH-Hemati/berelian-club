"use client";

import type { ColumnDef } from "@tanstack/react-table";

import { CalendarDays } from "lucide-react";

import { formatDate } from "@/utils/helper";

import { UserInfo } from "@/features/users/components/UserInfo";

import { TemplateNameCell } from "./TemplateNameCell";
import { TemplateActions } from "./TemplateActions";

export const columns: ColumnDef<any>[] = [
  {
    accessorKey: "name",
    header: "نام قالب",

    cell: ({ row }) => <TemplateNameCell template={row.original} />,
  },

  {
    accessorKey: "content",
    header: "متن پیامک",

    cell: ({ row }) => (
      <p className="line-clamp-2 whitespace-pre-wrap wrap-break-word text-100 leading-6 text-muted-foreground">
        {row.original.content || "—"}
      </p>
    ),
  },

  {
    accessorKey: "createdBy",
    header: "ایجادکننده",

    cell: ({ row }) => <UserInfo user={row.original.createdBy} />,
  },

  {
    accessorKey: "createdAt",
    header: "تاریخ ایجاد",

    cell: ({ row }) => (
      <div className="flex items-center gap-2 whitespace-nowrap text-200 font-medium text-foreground">
        <CalendarDays className="size-4 text-muted-foreground" />

        {formatDate(row.original.createdAt)}
      </div>
    ),
  },

  {
    id: "actions",
    header: "عملیات",

    cell: ({ row }) => <TemplateActions template={row.original} />,

    enableSorting: false,
    enableHiding: false,
  },
];
