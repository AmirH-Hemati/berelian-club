"use client";

import type { AppointmentType } from "@repo/schema";

import { Button, Card, StatusBadge } from "@repo/ui";

import {
  CalendarDays,
  CalendarCheck,
  Clock3,
  UserRound,
  Activity,
  Eye,
} from "lucide-react";

import Link from "next/link";

import { convertDate } from "@/utils/helper";

import PersonInfo from "@/components/PersonInfo";

import { typesMap } from "../data/typesMap";

import { DeleteAppointmentDialog } from "./DeleteAppointmentDialog";

interface AppointmentMobileCardProps {
  appointment: AppointmentType;
}

export default function AppointmentMobileCard({
  appointment,
}: AppointmentMobileCardProps) {
  return (
    <Card className="w-full gap-0 rounded-2xl border-border p-4 shadow-sm">
      {/* Appointment Header */}
      <div className="flex items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <CalendarCheck className="size-5" />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-base font-semibold text-foreground">
            {typesMap[appointment.type]?.label}
          </h3>

          <p className="text-xs text-muted-foreground">جلسه مشاوره</p>
        </div>
      </div>

      {/* Appointment Information */}
      <div className="mt-4 space-y-3 rounded-xl bg-primary/5 p-3">
        {/* Status */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Activity className="size-4 shrink-0" />
            <span>وضعیت جلسه</span>
          </div>

          <StatusBadge status={appointment.status} />
        </div>

        {/* Appointment Date */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <CalendarDays className="size-4 shrink-0" />
            <span>تاریخ جلسه</span>
          </div>

          <span className="text-sm font-medium tabular-nums">
            {convertDate(appointment.appointmentDate)}
          </span>
        </div>

        {/* Appointment Time */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock3 className="size-4 shrink-0" />
            <span>ساعت جلسه</span>
          </div>

          <span className="text-sm font-medium tabular-nums">
            {appointment.startAt} تا {appointment.endAt}
          </span>
        </div>

        {/* Consultant */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
            <UserRound className="size-4 shrink-0" />
            <span>مشاور</span>
          </div>

          <div className="min-w-0">
            <PersonInfo
              firstName={appointment.consultant?.firstName}
              lastName={appointment.consultant?.lastName}
              photo={appointment.consultant?.photo}
              subtitle="مشاور شما"
              fallbackName="در انتظار تخصیص مشاور"
            />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-4 flex items-center gap-2 border-t border-border/60 pt-3">
        <Button asChild variant="outline" className="h-10 flex-1">
          <Link href={`appointments/${appointment._id}`}>
            <Eye className="size-4" />
            مشاهده جزئیات
          </Link>
        </Button>

        {appointment.status === "pending" && (
          <DeleteAppointmentDialog appointmentId={appointment._id} />
        )}
      </div>
    </Card>
  );
}
