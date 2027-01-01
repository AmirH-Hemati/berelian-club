"use client";

import { Card } from "@repo/ui";

import type { UserFileType } from "@repo/schema";

import { CalendarDays, HardDrive, UserRound } from "lucide-react";

import PersonInfo from "@/components/PersonInfo";

import { convertDate, formatFileSize } from "@/utils/helper";

import LearningActions from "./LearningActions";

import { getFileIcon, getFileTypeBadge } from "../utils/fileHelpers";

interface LearningMobileCardProps {
  file: UserFileType;
}

export default function LearningMobileCard({ file }: LearningMobileCardProps) {
  return (
    <Card
      dir="rtl"
      className="
        w-full gap-0 rounded-2xl
        border-border/80 bg-card
        p-4 shadow-sm
      "
    >
      {/* File Header */}
      <div className="flex items-center gap-3">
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

        <div className="min-w-0 flex-1 space-y-1">
          <h3
            dir="auto"
            className="truncate text-300 font-semibold text-foreground"
            title={file.file?.originalName}
          >
            {file.file?.originalName || "فایل بدون نام"}
          </h3>

          <div className="flex items-center">
            {getFileTypeBadge(file.file?.fileType, file.file?.mimeType)}
          </div>
        </div>

        <LearningActions file={file} mobile />
      </div>

      {/* File Information */}
      <div
        className="
          mt-3 space-y-3 rounded-xl
          border border-border/50
          bg-muted/50 p-3
          dark:bg-muted/30
        "
      >
        {/* Upload Date */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex shrink-0 items-center gap-2 text-100 text-muted-foreground">
            <CalendarDays className="size-4 shrink-0" />
            <span>تاریخ ارسال</span>
          </div>

          <span className="text-200 font-medium tabular-nums text-foreground">
            {convertDate(file.createdAt)}
          </span>
        </div>

        {/* File Size */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex shrink-0 items-center gap-2 text-100 text-muted-foreground">
            <HardDrive className="size-4 shrink-0" />
            <span>حجم فایل</span>
          </div>

          <span className="text-200 font-medium tabular-nums text-foreground">
            {formatFileSize(file.file?.size)}
          </span>
        </div>

        {/* Sender */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex shrink-0 items-center gap-2 text-100 text-muted-foreground">
            <UserRound className="size-4 shrink-0" />
            <span>ارسال‌کننده</span>
          </div>

          <div className="min-w-0">
            <PersonInfo
              firstName={file.sentBy?.firstName}
              lastName={file.sentBy?.lastName}
              photo={file.sentBy?.photo}
              subtitle="ارسال‌کننده فایل"
            />
          </div>
        </div>
      </div>
    </Card>
  );
}