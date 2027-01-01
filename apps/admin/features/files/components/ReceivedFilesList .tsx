"use client";

import { Badge, Button, Spinner, DownloadButton } from "@repo/ui";

import { FolderOpen, CircleAlert, RefreshCw, Trash2 } from "lucide-react";

import { useMyFiles } from "../hooks/useMyFiles";
import { useDeleteFile } from "../hooks/useDeleteMyFile";

import { formatFileSize, formatDate } from "@/utils/helper";

import type { UserFileType } from "@repo/schema";

import { PaginationControls } from "./PaginationControls";
import { FILE_TYPE_CONFIG } from "./file-type-config";
import { SortSelect } from "@/components/SortSelect";

export default function ReceivedFilesList() {
  const { files, pagination, isLoading, isError, refetch } = useMyFiles();

  const { deleteFile, isDeleting } = useDeleteFile();

  if (isLoading) {
    return (
      <div className="flex min-h-72 items-center justify-center">
        <Spinner className="size-7" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex min-h-72 flex-col items-center justify-center gap-3">
        <CircleAlert className="size-10 text-destructive" />

        <p className="font-semibold">دریافت فایل‌ها با مشکل مواجه شد.</p>

        <Button variant="outline" onClick={() => refetch()}>
          <RefreshCw className="ml-2 size-4" />
          تلاش مجدد
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold">لیست فایل‌های دریافتی</h2>

        <SortSelect
          items={[
            { label: "جدیدترین", value: "-createdAt" },
            { label: "قدیمی‌ترین", value: "createdAt" },
          ]}
        />
      </div>

      {/* Files */}
      {!files?.length ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <FolderOpen className="size-7" />
          </div>

          <p className="font-semibold">هنوز فایلی دریافت نکرده‌اید</p>

          <p className="text-sm text-muted-foreground">
            فایل‌های ارسالی کاربران در این قسمت نمایش داده می‌شوند.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {files.map((file: UserFileType) => {
            const config =
              FILE_TYPE_CONFIG[
                file.file?.fileType as keyof typeof FILE_TYPE_CONFIG
              ] ?? FILE_TYPE_CONFIG.default;

            const Icon = config.icon;

            const senderName =
              [file.sentBy?.firstName, file.sentBy?.lastName]
                .filter(Boolean)
                .join(" ") || "فرستنده نامشخص";

            return (
              <div
                key={file._id}
                className="rounded-2xl border border-border/70 bg-card p-4 transition-all duration-200 hover:border-primary/25 hover:shadow-sm"
              >
                {/* File information */}
                <div className="flex items-start gap-3">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-muted/70">
                    <Icon className={`size-6 ${config.iconClassName}`} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3
                        className="truncate text-sm font-semibold text-foreground"
                        title={file.file?.originalName}
                      >
                        {file.file?.originalName || "فایل بدون نام"}
                      </h3>

                      <Badge
                        variant="outline"
                        className={`shrink-0 ${config.badgeClassName}`}
                      >
                        {config.label}
                      </Badge>
                    </div>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {senderName}
                    </p>
                  </div>
                </div>

                {/* File metadata */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>{formatFileSize(file.file?.size)}</span>
                  <span>{formatDate(file.createdAt)}</span>
                </div>

                {/* File actions */}
                <div className="mt-3 flex items-center justify-end gap-2 border-t border-border/60 pt-3">
                  <DownloadButton
                    variant="menu"
                    fileId={file.file?._id}
                    originalName={file.file?.originalName ?? "file"}
                    source="userFiles"
                  />

                  <Button
                    variant="ghost"
                    size="sm"
                    className="gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    disabled={isDeleting}
                    onClick={() => deleteFile(file._id)}
                  >
                    {isDeleting ? (
                      <Spinner className="size-4" />
                    ) : (
                      <Trash2 className="size-4" />
                    )}
                    حذف
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {(pagination?.totalPages ?? 0) > 1 && (
        <div className="border-t border-border pt-4">
          <PaginationControls
            page={pagination?.page || 1}
            totalPages={pagination?.totalPages || 1}
          />
        </div>
      )}
    </div>
  );
}
