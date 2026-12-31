"use client";

import type { ColumnDef } from "@tanstack/react-table";
import type { UserType } from "@repo/schema";

import { UserInfo } from "./UserInfo";
import { UserRoleBadge } from "./UserRoleBadge";
import { UserActions } from "./UserActions";

export const columns: ColumnDef<UserType>[] = [
  {
    accessorKey: "firstName",
    header: "اطلاعات کاربر",
    cell: ({ row }) => <UserInfo user={row.original} />,
  },

  {
    accessorKey: "email",
    header: "ایمیل",
    cell: ({ row }) => (
      <span
        dir="ltr"
        title={row.original.email || ""}
        className="block max-w-52 truncate text-right text-200 text-muted-foreground"
      >
        {row.original.email || "ثبت نشده"}
      </span>
    ),
  },

  {
    accessorKey: "phoneNumber",
    header: "شماره موبایل",
    cell: ({ row }) => (
      <span
        dir="ltr"
        className="whitespace-nowrap text-200 font-medium text-foreground"
      >
        {row.original.phoneNumber || "ثبت نشده"}
      </span>
    ),
  },

  {
    accessorKey: "role",
    header: "نقش کاربر",
    cell: ({ row }) => <UserRoleBadge role={row.original.role} />,
  },

  {
    id: "actions",
    header: "عملیات",
    cell: ({ row }) => <UserActions user={row.original} />,
  },
];
