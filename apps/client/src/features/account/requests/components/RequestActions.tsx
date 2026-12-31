"use client";

import type { RequestType } from "@repo/schema";

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@repo/ui";

import { MoreHorizontal, MessageCircle, Eye } from "lucide-react";

import Link from "next/link";

import { DeleteRequestDialog } from "./DeleteRequestDialog";

interface RequestActionsProps {
  request: RequestType;
}

export default function RequestActions({ request }: RequestActionsProps) {
  const hasChat = ["approved", "completed"].includes(request.status);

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

      <DropdownMenuContent align="end" className="w-48">
        {hasChat && (
          <>
            <DropdownMenuItem asChild>
              <Link
                href={`/account/chat/${request._id}`}
                className="flex cursor-pointer items-center gap-2"
              >
                <MessageCircle className="size-4" />
                مشاهده تاریخچه گفتگو
              </Link>
            </DropdownMenuItem>

            <DropdownMenuSeparator />
          </>
        )}

        <DropdownMenuItem asChild>
          <Link
            href={`requests/${request._id}`}
            className="flex cursor-pointer items-center gap-2"
          >
            <Eye className="size-4" />
            مشاهده جزئیات
          </Link>
        </DropdownMenuItem>

        {request.status === "pending" && (
          <>
            <DropdownMenuSeparator />

            <DropdownMenuItem asChild>
              <DeleteRequestDialog fullWidth requestId={request._id} />
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
