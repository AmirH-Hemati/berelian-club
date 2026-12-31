"use client";

import type { RequestType } from "@repo/schema";

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@repo/ui";

import {
  FileText,
  MessageCircle,
  MoreHorizontal,
  UserRound,
} from "lucide-react";

import Link from "next/link";

import { DeleteRequestDialog } from "./DeleteRequestDialog";

export function RequestActions({ request }: { request: RequestType }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-9 shrink-0 rounded-lg"
          aria-label="عملیات درخواست"
        >
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>عملیات درخواست</DropdownMenuLabel>

        <DropdownMenuSeparator />

        {["approved", "completed"].includes(request.status) && (
          <>
            <DropdownMenuItem asChild>
              <Link
                href={`/chat/${request._id}`}
                className="flex cursor-pointer items-center gap-2"
              >
                <MessageCircle className="size-4" />
                مشاهده تاریخچه گفتگو
              </Link>
            </DropdownMenuItem>

            <DropdownMenuSeparator />
          </>
        )}

        {request.investor?._id && (
          <DropdownMenuItem asChild>
            <Link
              href={`/users/${request.investor._id}`}
              className="flex cursor-pointer items-center gap-2"
            >
              <UserRound className="size-4" />
              مشاهده اطلاعات کاربر
            </Link>
          </DropdownMenuItem>
        )}

        <DropdownMenuItem asChild>
          <Link
            href={`/requests/${request._id}`}
            className="flex cursor-pointer items-center gap-2"
          >
            <FileText className="size-4" />
            مشاهده جزئیات درخواست
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem variant="destructive" asChild>
          <DeleteRequestDialog requestId={request._id} />
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
