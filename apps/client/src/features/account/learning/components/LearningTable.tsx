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
} from "@repo/ui";

import { CircleAlert, FolderOpen } from "lucide-react";

import type { UserFileType } from "@repo/schema";

import { useMyFiles } from "../hooks/useMyFiles";

import { convertDate, formatFileSize } from "@/utils/helper";
import { PaginationControls } from "@/components/PaginationControls";

import LearningToolbar from "./LearningToolbar";
import LearningMobileCard from "./LearningMobileCard";
import LearningActions from "./LearningActions";

import { getFileIcon, getFileTypeBadge } from "../utils/fileHelpers";
import PersonInfo from "@/components/PersonInfo";

export default function LearningTable() {
  const { files, pagination, isLoading, isError, refetch } = useMyFiles();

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
        <LearningToolbar />
      </div>

      {/* Error State */}
      {isError ? (
        <div
          className="
            flex flex-col items-center justify-center
            gap-3 px-4 py-12 text-center
          "
        >
          <div
            className="
              flex size-12 items-center justify-center
              rounded-2xl bg-destructive/10 text-destructive
            "
          >
            <CircleAlert className="size-5" />
          </div>

          <div className="space-y-1">
            <p className="text-200 font-semibold text-foreground">
              دریافت فایل‌ها با خطا مواجه شد
            </p>

            <p className="text-100 text-muted-foreground">
              متأسفانه اطلاعات در حال حاضر قابل دریافت نیست.
            </p>
          </div>

          <Button variant="outline" size="sm" onClick={() => refetch()}>
            تلاش مجدد
          </Button>
        </div>
      ) : files?.length === 0 ? (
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
            <FolderOpen className="size-5" />
          </div>

          <p className="text-200 font-semibold text-foreground">
            فایلی یافت نشد
          </p>

          <p className="text-100 text-muted-foreground">
            فایل‌های آموزشی ارسال‌شده برای شما در این قسمت نمایش داده می‌شوند.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="space-y-3 pt-4 md:hidden">
            {files?.map((file: UserFileType) => (
              <LearningMobileCard key={file._id} file={file} />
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
                    فایل آموزشی
                  </TableHead>

                  <TableHead className="h-12 px-4 text-right font-semibold">
                    تاریخ ارسال
                  </TableHead>

                  <TableHead className="h-12 px-4 text-right font-semibold">
                    نوع فایل
                  </TableHead>

                  <TableHead className="h-12 px-4 text-right font-semibold">
                    ارسال‌کننده
                  </TableHead>

                  <TableHead className="h-12 px-4 text-center font-semibold">
                    عملیات
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {files?.map((file: UserFileType) => (
                  <TableRow
                    key={file._id}
                    className="
                      border-border/50
                      transition-colors duration-200
                      hover:bg-muted/40
                    "
                  >
                    {/* File Information */}
                    <TableCell className="px-4 py-4">
                      <div className="flex min-w-52 items-center gap-3">
                        <div
                          className="
                            flex size-11 shrink-0
                            items-center justify-center
                            rounded-xl border border-primary/10
                            bg-primary/10 text-primary
                          "
                        >
                          {getFileIcon(file.file?.fileType)}
                        </div>

                        <div className="flex min-w-0 flex-col">
                          <span
                            className="
                              max-w-56 truncate
                              text-200 font-semibold text-foreground
                            "
                            title={file.file?.originalName}
                          >
                            {file.file?.originalName || "فایل بدون نام"}
                          </span>

                          <span className="mt-1 text-100 text-muted-foreground">
                            {formatFileSize(file.file?.size)}
                          </span>
                        </div>
                      </div>
                    </TableCell>

                    {/* Upload Date */}
                    <TableCell className="px-4 py-4">
                      <span className="text-200 tabular-nums text-foreground">
                        {convertDate(file.createdAt)}
                      </span>
                    </TableCell>

                    {/* File Type */}
                    <TableCell className="px-4 py-4">
                      {getFileTypeBadge(
                        file.file?.fileType,
                        file.file?.mimeType,
                      )}
                    </TableCell>

                    {/* Sender */}
                    <TableCell className="px-4 py-4">
                      <PersonInfo
                        firstName={file.sentBy?.firstName}
                        lastName={file.sentBy?.lastName}
                        photo={file.sentBy?.photo}
                        subtitle="ارسال‌کننده فایل"
                      />
                    </TableCell>

                    {/* Actions */}
                    <TableCell className="px-4 py-4">
                      <div className="flex justify-center">
                        <LearningActions file={file} />
                      </div>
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
            page={pagination?.page || 1}
            totalPages={pagination?.totalPages || 1}
          />
        </div>
      )}
    </div>
  );
}