"use client";

import { Card } from "@repo/ui";

import type { UserFileType } from "@repo/schema";

import { CalendarDays, HardDrive } from "lucide-react";

import PersonInfo from "@/components/PersonInfo";

import { convertDate, formatFileSize } from "@/utils/helper";

import LearningActions from "./LearningActions";

import { getFileIcon, getFileTypeBadge } from "../utils/fileHelpers";

interface LearningMobileCardProps {
  file: UserFileType;
}

export default function LearningMobileCard({ file }: LearningMobileCardProps) {
  return (
    <Card className="w-full gap-0 rounded-2xl border-border p-4 shadow-sm">
      {/* File Header */}
      <div className="flex items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
          {getFileIcon(file.file?.fileType)}
        </div>

        <div className="min-w-0 flex-1">
          <h3
            className="truncate text-base font-semibold text-foreground"
            title={file.file?.originalName}
          >
            {file.file?.originalName || "فایل بدون نام"}
          </h3>

          <div className="mt-1">
            {getFileTypeBadge(file.file?.fileType, file.file?.mimeType)}
          </div>
        </div>
      </div>

      {/* File Information */}
      <div className="mt-4 space-y-3 rounded-xl bg-primary/5 p-3">
        {/* Upload Date */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
            <CalendarDays className="size-4" />
            <span>تاریخ ارسال</span>
          </div>

          <span className="text-sm font-medium tabular-nums">
            {convertDate(file.createdAt)}
          </span>
        </div>

        {/* File Size */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
            <HardDrive className="size-4" />
            <span>حجم فایل</span>
          </div>

          <span className="text-sm font-medium">
            {formatFileSize(file.file?.size)}
          </span>
        </div>

        {/* Sender */}
        <div className="flex items-center justify-between gap-3">
          <span className="shrink-0 text-xs text-muted-foreground">
            ارسال‌کننده
          </span>

          <PersonInfo
            firstName={file.sentBy?.firstName}
            lastName={file.sentBy?.lastName}
            photo={file.sentBy?.photo}
            subtitle="ارسال‌کننده فایل"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="mt-4 flex items-center gap-2 border-t border-border/60 pt-3">
        <LearningActions file={file} mobile />
      </div>
    </Card>
  );
}
