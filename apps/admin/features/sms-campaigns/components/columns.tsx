"use client";

import type { ColumnDef } from "@tanstack/react-table";
import type { SmsCampaign } from "@repo/schema";

import { Checkbox } from "@repo/ui";

import { UserInfo } from "@/features/users/components/UserInfo";

import { CampaignActions } from "./CampaignActions";
import { CampaignDates } from "./CampaignDates";
import { CampaignRoleBadge } from "./CampaignRoleBadge";
import { CampaignStatusBadge } from "./CampaignStatusBadge";
import { TemplateNameCell } from "@/features/sms-templates/components/TemplateNameCell";

export const columns: ColumnDef<SmsCampaign>[] = [
  {
    id: "select",

    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="انتخاب همه"
      />
    ),

    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="انتخاب کمپین"
      />
    ),

    enableSorting: false,
    enableHiding: false,
  },

  {
    accessorKey: "templateSnapshot",
    header: "قالب پیامک",

    cell: ({ row }) => <TemplateNameCell template={row.original.templateSnapshot} />,
  },

  {
    accessorKey: "recipientRole",
    header: "گروه دریافت‌کنندگان",

    cell: ({ row }) => <CampaignRoleBadge role={row.original.recipientRole} />,
  },

  {
    accessorKey: "status",
    header: "وضعیت",

    cell: ({ row }) => <CampaignStatusBadge status={row.original.status} />,
  },

  {
    accessorKey: "createdBy",
    header: "ایجاد کننده",

    cell: ({ row }) => <UserInfo user={row.original.createdBy} />,
  },

  {
    accessorKey: "createdAt",
    header: "تاریخ‌ها",

    cell: ({ row }) => <CampaignDates campaign={row.original} />,
  },

  {
    id: "actions",
    header: "عملیات",

    cell: ({ row }) => <CampaignActions campaign={row.original} />,

    enableSorting: false,
    enableHiding: false,
  },
];
