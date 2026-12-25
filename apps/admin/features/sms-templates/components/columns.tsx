"use client";

import {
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
  CalendarDays,
  FileText,
  MessageSquareText,
  MoreHorizontal,
  Pencil,
  UserRound,
} from "lucide-react";

import { formatDate } from "@/utils/helper";
import { DeleteSmsTemplateDialog } from "./DeleteSmsTemplateDialog";
import Link from "next/link";
import { ToggleSmsTemplateActive } from "./ToggleSmsTemplateActive";
import { EditSmsTemplateDialog } from "./EditSmsTemplateDialog";

function TemplateNameCell({ template }: { template: any }) {
  return (
    <div className="flex min-w-48 items-start gap-3">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-primary/10 text-primary">
        <MessageSquareText className="size-5" />
      </div>

      <div className="flex-1">
        <p className="truncate text-200 font-semibold text-foreground">
          {template.name || "بدون نام"}
        </p>
        {template.content ? (
          <p className="mt-1 text-100 text-muted-foreground whitespace-pre-wrap line-clamp-2">
            {template.content}
          </p>
        ) : (
          <p className="mt-1   text-100   text-muted-foreground">بدون توضیح</p>
        )}
      </div>
    </div>
  );
}

function ContentCell({ content }: { content: string }) {
  return (
    <p className="line-clamp-2 whitespace-pre-wrap wrap-break-word text-100 leading-6 text-muted-foreground">
      {content || "—"}
    </p>
  );
}

function CreatedByCell({
  firstName,
  lastName,
}: {
  firstName?: string;
  lastName?: string;
}) {
  const fullName =
    [firstName, lastName].filter(Boolean).join(" ") || "کاربر ناشناس";
  const initials = `${firstName?.[0] ?? ""}${lastName?.[0] ?? ""}` || "?";

  return (
    <div className="flex min-w-36 items-center gap-2">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-[11px] font-bold text-muted-foreground">
        {initials}
      </div>
      <div className="min-w-0">
        <p className="truncate text-200 font-medium text-foreground">
          {fullName}
        </p>
        <p className="mt-0.5 text-100 text-muted-foreground">ایجادکننده</p>
      </div>
    </div>
  );
}

function TemplateActions({ template }: { template: any }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-9 rounded-lg"
          aria-label="عملیات قالب"
        >
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>عملیات قالب</DropdownMenuLabel>
        <DropdownMenuSeparator />

        <EditSmsTemplateDialog
          template={template}
          trigger={
            <DropdownMenuItem onSelect={(event) => event.preventDefault()}>
              <Pencil className="ml-2 size-4" />
              مشاهده و ویرایش قالب
            </DropdownMenuItem>
          }
        />

        <DropdownMenuItem asChild>
          <Link
            href={`/users/${template.createdBy?._id}`}
            className="flex cursor-pointer items-center gap-2"
          >
            <UserRound className="size-4" />
            مشاهده ایجادکننده
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator />
        <ToggleSmsTemplateActive
          templateId={template._id}
          isActive={template.isActive}
        />

        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" asChild>
          <DeleteSmsTemplateDialog templateId={template._id} />
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export const columns: ColumnDef<any>[] = [
  {
    accessorKey: "name",
    header: "نام قالب",
    cell: ({ row }) => <TemplateNameCell template={row.original} />,
  },
  {
    accessorKey: "content",
    header: "متن پیامک",
    cell: ({ row }) => <ContentCell content={row.original.content} />,
  },

  {
    accessorKey: "createdBy",
    header: "ایجادکننده",
    cell: ({ row }) => {
      const user = row.original.createdBy;
      return (
        <CreatedByCell firstName={user?.firstName} lastName={user?.lastName} />
      );
    },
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
  },
];
