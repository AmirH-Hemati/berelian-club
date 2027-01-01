"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  Button,
  TableSkeleton,
  StatusBadge,
} from "@repo/ui";

import { CalendarDays, MoreHorizontalIcon, Clock3, Eye } from "lucide-react";

import Link from "next/link";

import type { AppointmentType } from "@repo/schema";

import { PaginationControls } from "@/components/PaginationControls";
import PersonInfo from "@/components/PersonInfo";

import { convertDate } from "@/utils/helper";

import Typebadge from "../../requests/components/Typebadge";

import { typesMap } from "../data/typesMap";
import { useAppointments } from "../hooks/useAppointments";

import { DeleteAppointmentDialog } from "./DeleteAppointmentDialog";
import AppointmentsToolbar from "./AppointmentsToolbar";
import AppointmentMobileCard from "./AppointmentMobileCard";

export default function AppointmentsTable() {
  const { appointments, pagination, isLoading, isError, refetch, error } =
    useAppointments();

  if (isLoading) return <TableSkeleton />;

  return (
    <div
      dir="rtl"
      className="
        flex flex-col
        md:overflow-hidden
        md:rounded-2xl
        md:border md:border-border/70
        md:bg-card md:shadow-sm
      "
    >
      {/* Toolbar */}
      <div
        className="
          rounded-xl border border-border/70
          bg-card shadow-sm
          md:rounded-none md:border-0
          md:border-b md:border-border/60
          md:shadow-none
        "
      >
        <AppointmentsToolbar />
      </div>

      {/* Error */}
      {isError ? (
        <div
          className="
            flex flex-col items-center justify-center
            gap-3 p-6 py-12 text-center
          "
        >
          <div
            className="
              flex size-12 items-center justify-center
              rounded-2xl bg-destructive/10 text-destructive
            "
          >
            <MoreHorizontalIcon className="size-5" />
          </div>

          <p className="text-200 text-muted-foreground">
            {error?.response?.data?.message ||
              "خطا در دریافت اطلاعات مشاوره‌ها"}
          </p>

          <Button variant="outline" size="sm" onClick={() => refetch()}>
            تلاش مجدد
          </Button>
        </div>
      ) : appointments.length === 0 ? (
        /* Empty State */
        <div
          className="
            flex flex-col items-center justify-center
            gap-2 px-4 py-12 text-center
          "
        >
          <div
            className="
              mb-1 flex size-12 items-center justify-center
              rounded-2xl border border-border/50
              bg-muted/60 text-muted-foreground
            "
          >
            <CalendarDays className="size-5" />
          </div>

          <p className="text-200 font-semibold text-foreground">
            مشاوره‌ای یافت نشد
          </p>

          <p className="text-100 text-muted-foreground">
            جلسات مشاوره رزروشده شما در این قسمت نمایش داده می‌شوند.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="space-y-3 pt-4 md:hidden">
            {appointments.map((appointment: AppointmentType) => (
              <AppointmentMobileCard
                key={appointment._id}
                appointment={appointment}
              />
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden w-full overflow-x-auto md:block">
            <Table>
              <TableHeader>
                <TableRow
                  className="
                    border-border/60
                    bg-muted/50 hover:bg-muted/50
                  "
                >
                  <TableHead className="h-12 px-4 text-right font-semibold">
                    مشاور
                  </TableHead>

                  <TableHead className="h-12 px-4 text-right font-semibold">
                    نوع جلسه
                  </TableHead>

                  <TableHead className="h-12 px-4 text-right font-semibold">
                    تاریخ و ساعت
                  </TableHead>

                  <TableHead className="h-12 px-4 text-right font-semibold">
                    وضعیت
                  </TableHead>

                  <TableHead className="whitespace-nowrap text-center">
                    جزئیات / عملیات
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {appointments.map((appointment: AppointmentType) => (
                  <TableRow
                    key={appointment._id}
                    className="
                      border-border/50
                      transition-colors duration-200
                      hover:bg-muted/40
                    "
                  >
                    {/* Consultant */}
                    <TableCell className="px-4 py-4">
                      <PersonInfo
                        firstName={appointment.consultant?.firstName}
                        lastName={appointment.consultant?.lastName}
                        photo={appointment.consultant?.photo}
                        subtitle="مشاور شما"
                        fallbackName="در انتظار تخصیص مشاور"
                      />
                    </TableCell>

                    {/* Appointment Type */}
                    <TableCell className="px-4 py-4">
                      <Typebadge type={appointment.type} types={typesMap} />
                    </TableCell>

                    {/* Date & Time */}
                    <TableCell className="px-4 py-4">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center gap-2 text-200 font-medium text-foreground">
                          <CalendarDays className="size-4 text-muted-foreground" />

                          <span className="tabular-nums">
                            {convertDate(appointment.appointmentDate)}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-100 text-muted-foreground">
                          <Clock3 className="size-3.5" />

                          <span className="tabular-nums">
                            {appointment.startAt} تا {appointment.endAt}
                          </span>
                        </div>
                      </div>
                    </TableCell>

                    {/* Status */}
                    <TableCell className="px-4 py-4">
                      <StatusBadge status={appointment.status} />
                    </TableCell>

                    {/* Actions */}
                    <TableCell className="px-4 py-4">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="
                              size-9 rounded-lg
                              text-muted-foreground
                              hover:bg-muted hover:text-foreground
                            "
                            aria-label="عملیات مشاوره"
                          >
                            <MoreHorizontalIcon className="size-5" />
                          </Button>
                        </DropdownMenuTrigger>

                        <DropdownMenuContent align="end" className="min-w-48">
                          <DropdownMenuItem asChild>
                            <Link
                              href={`/account/appointments/${appointment._id}`}
                            >
                              <Eye className="size-4" />
                              مشاهده جزئیات
                            </Link>
                          </DropdownMenuItem>

                          {appointment.status === "pending" && (
                            <>
                              <DropdownMenuSeparator />

                              <DropdownMenuItem asChild>
                                <DeleteAppointmentDialog
                                  fullWidth
                                  appointmentId={appointment._id}
                                />
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}

      {/* Pagination */}
      {!isError && (pagination?.totalPages ?? 0) > 1 && (
        <div
          className="
            mt-3 rounded-xl border border-border/60
            bg-card px-4 py-3
            md:mt-0 md:rounded-none
            md:border-0 md:border-t
          "
        >
          <PaginationControls
            page={pagination.page}
            totalPages={pagination.totalPages}
          />
        </div>
      )}
    </div>
  );
}
