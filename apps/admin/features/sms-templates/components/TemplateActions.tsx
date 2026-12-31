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

import { MoreHorizontal, Pencil, UserRound } from "lucide-react";

import Link from "next/link";

import { DeleteSmsTemplateDialog } from "./DeleteSmsTemplateDialog";
import { ToggleSmsTemplateActive } from "./ToggleSmsTemplateActive";
import { EditSmsTemplateDialog } from "./EditSmsTemplateDialog";

export function TemplateActions({ template }: { template: any }) {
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
              مشاهده ویرایش قالب
            </DropdownMenuItem>
          }
        />

        {template.createdBy?._id && (
          <DropdownMenuItem asChild>
            <Link
              href={`/users/${template.createdBy._id}`}
              className="flex cursor-pointer items-center gap-2"
            >
              <UserRound className="size-4" />
              مشاهده ایجادکننده
            </Link>
          </DropdownMenuItem>
        )}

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
