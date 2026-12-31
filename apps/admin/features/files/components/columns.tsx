"use client";

import type { ColumnDef } from "@tanstack/react-table";
import type { FileType } from "@repo/schema";

import { formatDate } from "@/utils/helper";

import { FileInfo } from "./FileInfo";
import { FileTypeBadge } from "./FileTypeBadge";
import { FileActions } from "./FileActions";

export const columns: ColumnDef<FileType>[] = [
  {
    accessorKey: "originalName",
    header: "اطلاعات فایل",

    cell: ({ row }) => <FileInfo file={row.original} />,
  },

  {
    accessorKey: "fileType",
    header: "نوع فایل",

    cell: ({ row }) => (
      <FileTypeBadge
        fileType={row.original.fileType}
        mimeType={row.original.mimeType}
      />
    ),
  },

  {
    accessorKey: "createdAt",
    header: "تاریخ آپلود",

    cell: ({ row }) => (
      <div className="whitespace-nowrap text-200 font-medium text-foreground">
        {formatDate(row.original.createdAt)}
      </div>
    ),
  },

  {
    id: "actions",
    header: "عملیات",

    cell: ({ row }) => <FileActions file={row.original} />,

    enableSorting: false,
    enableHiding: false,
  },
];
