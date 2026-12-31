"use client";

import type { AppointmentType } from "@repo/schema";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Button,
} from "@repo/ui";

import { MoreHorizontalIcon, Trash2, UserRound, Eye } from "lucide-react";

import Link from "next/link";
import { useDeleteAppointment } from "../hooks/useDeleteAppointment";

export function AppointmentActions({
  appointment,
}: {
  appointment: AppointmentType;
}) {
  const { deleteAppointment, isDeleting } = useDeleteAppointment();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-9 shrink-0 rounded-lg"
          aria-label="عملیات مشاوره"
        >
          <MoreHorizontalIcon className="size-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>عملیات مشاوره</DropdownMenuLabel>

        <DropdownMenuSeparator />

        {appointment.investor?._id && (
          <DropdownMenuItem asChild>
            <Link
              href={`/users/${appointment.investor._id}`}
              className="flex cursor-pointer items-center gap-2"
            >
              <UserRound className="size-4" />
              مشاهده اطلاعات سرمایه‌گذار
            </Link>
          </DropdownMenuItem>
        )}

        <DropdownMenuItem asChild>
          <Link
            href={`/appointments/${appointment._id}`}
            className="flex cursor-pointer items-center gap-2"
          >
            <Eye className="size-4" />
            مشاهده جزئیات مشاوره
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          variant="destructive"
          disabled={isDeleting}
          onClick={() => deleteAppointment(appointment._id)}
          className="flex cursor-pointer items-center gap-2"
        >
          <Trash2 className="size-4" />
          حذف مشاوره
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
