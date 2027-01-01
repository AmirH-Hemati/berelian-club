"use client";

import {
  CalendarDays,
  CalendarClock,
  PhoneCall,
  Video,
  ArrowLeft,
  Clock3,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardSkeleton,
  ScrollArea,
  StatusBadge,
} from "@repo/ui";

import AsyncState from "@/components/AsyncState";
import type { AppointmentType } from "@repo/schema";
import Link from "next/link";

import { convertDate } from "@/utils/helper";
import { useRecentAppointments } from "../hooks/useRecentAppointments";

const appointmentTypesMap = {
  phone: {
    label: "مشاوره تلفنی",
    icon: PhoneCall,
  },
  online: {
    label: "مشاوره آنلاین",
    icon: Video,
  },
};

export default function RecentAppointments() {
  const { appointments, isLoading, isError, refetch } = useRecentAppointments();

  return (
    <Card
      dir="rtl"
      className="overflow-hidden rounded-2xl border-border/60 bg-card shadow-sm"
    >
      <CardHeader
        className="
          flex flex-row items-center justify-between
          gap-3 space-y-0
          border-b border-border/50
          bg-card px-5 py-4
        "
      >
        <div className="flex items-center gap-3">
          <div
            className="
              flex size-10 shrink-0
              items-center justify-center
              rounded-xl bg-primary/10 text-primary
            "
          >
            <CalendarClock className="size-5" strokeWidth={1.8} />
          </div>

          <div className="space-y-1">
            <CardTitle className="text-base font-bold">
              نوبت‌های مشاوره در جریان شما
            </CardTitle>

            <p className="text-100 text-muted-foreground">
              {appointments?.length
                ? `${appointments.length.toLocaleString("fa-IR")} جلسه مشاوره`
                : "بدون جلسه"}
            </p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4">
        <AsyncState
          data={appointments}
          isLoading={isLoading}
          isError={isError}
          refetch={refetch}
          loading={<CardSkeleton />}
          emptyTitle="هنوز جلسه‌ای رزرو نکرده‌اید"
          emptyDescription="جلسات مشاوره رزرو‌شده شما در این قسمت نمایش داده می‌شوند."
          emptyIcon={CalendarDays}
        >
          <ScrollArea className="h-80">
            <div className="space-y-3">
              {appointments?.map((appointment: AppointmentType) => {
                const config =
                  appointmentTypesMap[
                    appointment.type as keyof typeof appointmentTypesMap
                  ];

                if (!config) return null;

                const Icon = config.icon;

                return (
                  <div
                    key={appointment._id}
                    className="
                      rounded-xl border border-border/60
                      bg-muted/30 p-4
                      transition-colors duration-200
                      hover:bg-muted/50
                    "
                  >
                    {/* Appointment Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className="
                            flex size-9 shrink-0
                            items-center justify-center
                            rounded-lg border border-primary/10
                            bg-primary/[0.07] text-primary
                          "
                        >
                          <Icon className="size-4" strokeWidth={1.8} />
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-200 font-semibold text-foreground">
                            {config.label}
                          </p>

                          <p className="mt-1 truncate text-100 text-muted-foreground">
                            جلسه مشاوره شما
                          </p>
                        </div>
                      </div>

                      <StatusBadge status={appointment.status} />
                    </div>

                    {/* Description */}
                    {appointment.description && (
                      <p className="mt-3 line-clamp-2 text-100 leading-6 text-muted-foreground">
                        {appointment.description}
                      </p>
                    )}

                    {/* Appointment Schedule */}
                    <div
                      className="
                        mt-3 flex flex-wrap items-center
                        gap-x-4 gap-y-2
                        text-100 text-muted-foreground
                      "
                    >
                      <span className="flex items-center gap-1.5">
                        <CalendarDays className="size-3.5 text-primary" />
                        {convertDate(appointment.appointmentDate)}
                      </span>

                      <span className="flex items-center gap-1.5">
                        <Clock3 className="size-3.5 text-primary" />
                        {appointment.startAt} تا {appointment.endAt}
                      </span>
                    </div>

                    {/* Footer */}
                    <div
                      className="
                        mt-3 flex items-center justify-between
                        border-t border-border/50 pt-3
                      "
                    >
                      <span className="text-100 text-muted-foreground">
                        اطلاعات جلسه مشاوره
                      </span>

                      <Link
                        href={`/account/appointments/${appointment._id}`}
                        className="
                          inline-flex items-center gap-1.5
                          text-100 font-semibold text-primary
                          transition-colors hover:text-primary/80
                        "
                      >
                        مشاهده جزئیات
                        <ArrowLeft className="size-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        </AsyncState>
      </CardContent>
    </Card>
  );
}
