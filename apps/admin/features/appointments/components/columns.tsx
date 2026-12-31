"use client";

import type { ColumnDef } from "@tanstack/react-table";
import type { AppointmentType } from "@repo/schema";

import { StatusBadge } from "@repo/ui";

import { CalendarDays, Clock3 } from "lucide-react";

import { formatDate } from "@/utils/helper";

import { UserInfo } from "../../users/components/UserInfo";
import { ReceptionInfo } from "../../requests/components/ReceptionInfo";

import { AppointmentActions } from "./AppointmentActions";
import { AppointmentTypeBadge } from "./AppointmentTypeBadge";

export const columns: ColumnDef<AppointmentType>[] = [
  {
    accessorKey: "investor",
    header: "اطلاعات سرمایه‌گذار",
    cell: ({ row }) => <UserInfo user={row.original.investor} />,
  },

  {
    accessorKey: "type",
    header: "نوع مشاوره",
    cell: ({ row }) => <AppointmentTypeBadge type={row.original.type} />,
  },

  {
    accessorKey: "appointmentDate",
    header: "زمان مشاوره",
    cell: ({ row }) => {
      const appointment = row.original;

      return (
        <div className="flex min-w-36 flex-col gap-1.5">
          <span className="flex items-center gap-1.5 text-200 font-semibold text-foreground">
            <CalendarDays className="size-3.5 text-muted-foreground" />

            {formatDate(appointment.appointmentDate)}
          </span>

          <span className="flex items-center gap-1.5 text-100 text-muted-foreground">
            <Clock3 className="size-3.5" />
            {appointment.startAt} تا {appointment.endAt}
          </span>
        </div>
      );
    },
  },

  {
    accessorKey: "consultant",
    header: "مشاور",
    cell: ({ row }) => (
      <ReceptionInfo user={row.original.consultant} label="مشاور جلسه" />
    ),
  },

  {
    accessorKey: "status",
    header: "وضعیت",
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },

  {
    id: "actions",
    header: () => <div className="text-center">عملیات</div>,
    cell: ({ row }) => (
      <div className="flex justify-center">
        <AppointmentActions appointment={row.original} />
      </div>
    ),
  },
];
