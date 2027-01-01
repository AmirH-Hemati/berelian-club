"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Button,
  TableSkeleton,
  StatusBadge,
} from "@repo/ui";

import { PaginationControls } from "@/components/PaginationControls";

import { MoreHorizontalIcon, MessageCircle } from "lucide-react";

import type { RequestType } from "@repo/schema";

import { typesMap } from "../data/typesMap";
import { useRequests } from "../hooks/useRequests";

import Typebadge from "./Typebadge";
import RequestsToolbar from "./RequestsToolbar";
import RequestMobileCard from "./RequestMobileCard";
import RequestActions from "./RequestActions";

import { convertDate } from "@/utils/helper";

import PersonInfo from "@/components/PersonInfo";

export default function RequestsTable() {
  const { requests, pagination, isLoading, isError, error, refetch } =
    useRequests();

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
        <RequestsToolbar />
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
            {error?.message || "خطا در دریافت درخواست‌ها"}
          </p>

          <Button variant="outline" size="sm" onClick={() => refetch()}>
            تلاش مجدد
          </Button>
        </div>
      ) : requests?.length === 0 ? (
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
            <MessageCircle className="size-5" />
          </div>

          <p className="text-200 font-semibold text-foreground">
            درخواستی یافت نشد
          </p>

          <p className="text-100 text-muted-foreground">
            درخواست‌های ثبت‌شده شما در این قسمت نمایش داده می‌شوند.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="space-y-3 pt-4 md:hidden">
            {requests?.map((request: RequestType) => (
              <RequestMobileCard key={request._id} request={request} />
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
                    مسئول پیگیری
                  </TableHead>

                  <TableHead className="h-12 px-4 text-right font-semibold">
                    نوع درخواست
                  </TableHead>

                  <TableHead className="h-12 px-4 text-right font-semibold">
                    تاریخ ثبت
                  </TableHead>

                  <TableHead className="h-12 px-4 text-right font-semibold">
                    زمان تکمیل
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
                {requests?.map((request: RequestType) => (
                  <TableRow
                    key={request._id}
                    className="
                      border-border/50
                      transition-colors duration-200
                      hover:bg-muted/40
                    "
                  >
                    {/* مسئول پیگیری */}
                    <TableCell className="px-4 py-4">
                      <PersonInfo
                        firstName={request.assignedTo?.firstName}
                        lastName={request.assignedTo?.lastName}
                        photo={request.assignedTo?.photo}
                        subtitle="مسئول پیگیری"
                        fallbackName="در انتظار تخصیص مسئول"
                      />
                    </TableCell>

                    {/* نوع درخواست */}
                    <TableCell className="px-4 py-4">
                      <Typebadge type={request.type} types={typesMap} />
                    </TableCell>

                    {/* تاریخ ثبت */}
                    <TableCell className="px-4 py-4">
                      <span className="text-200 tabular-nums text-foreground">
                        {convertDate(request.createdAt)}
                      </span>
                    </TableCell>

                    {/* زمان تکمیل */}
                    <TableCell className="px-4 py-4">
                      {request.completedAt ? (
                        <span className="text-200 tabular-nums text-foreground">
                          {convertDate(request.completedAt)}
                        </span>
                      ) : (
                        <span className="text-100 text-muted-foreground">
                          تکمیل نشده است
                        </span>
                      )}
                    </TableCell>

                    {/* وضعیت */}
                    <TableCell className="px-4 py-4">
                      <StatusBadge status={request.status} />
                    </TableCell>

                    {/* عملیات */}
                    <TableCell className="px-4 py-4">
                      <RequestActions request={request} />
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
            page={pagination?.page}
            totalPages={pagination?.totalPages}
          />
        </div>
      )}
    </div>
  );
}
