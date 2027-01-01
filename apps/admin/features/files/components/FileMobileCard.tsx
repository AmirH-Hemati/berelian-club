"use client";

import type { FileType } from "@repo/schema";

import { Card, Checkbox, cn } from "@repo/ui";

import { CalendarDays, FileText } from "lucide-react";

import { formatDate } from "@/utils/helper";

import { FileInfo } from "./FileInfo";
import { FileTypeBadge } from "./FileTypeBadge";
import { FileActions } from "./FileActions";

interface FileMobileCardProps {
  file: FileType;
  isSelected?: boolean;
  onSelectionChange?: (selected: boolean) => void;
}

export function FileMobileCard({
  file,
  isSelected = false,
  onSelectionChange,
}: FileMobileCardProps) {
  return (
    <Card
      dir="rtl"
      data-state={isSelected ? "selected" : undefined}
      className={cn(
        "w-full gap-0 overflow-hidden rounded-xl",
        "border border-border/70 bg-card p-3.5 shadow-sm",
        "transition-colors duration-200",

        "data-[state=selected]:border-primary/50",
        "data-[state=selected]:bg-primary/5",
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          {onSelectionChange && (
            <Checkbox
              checked={isSelected}
              onCheckedChange={(checked) => onSelectionChange(checked === true)}
              aria-label={`انتخاب فایل ${file.originalName}`}
              className="shrink-0"
            />
          )}

          <div className="min-w-0 flex-1">
            <FileInfo file={file} />
          </div>
        </div>

        <div className="shrink-0">
          <FileActions file={file} />
        </div>
      </div>

      {/* File Information */}
      <div className="mt-3 space-y-3 border-t border-border/60 pt-3">
        {/* File Type */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <FileText className="size-4 shrink-0" />

            <span>نوع فایل</span>
          </div>

          <FileTypeBadge fileType={file.fileType} mimeType={file.mimeType} />
        </div>

        {/* Created At */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <CalendarDays className="size-4 shrink-0" />

            <span>تاریخ آپلود</span>
          </div>

          <span className="text-sm font-medium tabular-nums text-foreground">
            {formatDate(file.createdAt)}
          </span>
        </div>
      </div>
    </Card>
  );
}
