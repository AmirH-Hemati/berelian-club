"use client";

import type { UserType } from "@repo/schema";

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@repo/ui";

import { MoreHorizontal, UserRound, Trash2 } from "lucide-react";

import Link from "next/link";
import { useDeleteUser } from "../hooks/useDeleteUser";

export function UserActions({ user }: { user: UserType }) {
  const { deleteUser, isDeleting } = useDeleteUser();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-9 rounded-lg"
          aria-label="عملیات کاربر"
        >
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel>عملیات کاربر</DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuItem asChild>
          <Link
            href={`/users/${user._id}`}
            className="flex cursor-pointer items-center gap-2"
          >
            <UserRound className="size-4" />
            مشاهده جزئیات کاربر
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          variant="destructive"
          className="cursor-pointer gap-2"
          onClick={() => deleteUser(user._id)}
          disabled={isDeleting}
        >
          <Trash2 className="size-4" />
          حذف کاربر
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
