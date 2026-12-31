"use client";

import type { FileType } from "@repo/schema";

import { Card, Checkbox } from "@repo/ui";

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
      data-state={isSelected ? "selected" : undefined}
      className="w-full gap-0 overflow-hidden rounded-xl border-border p-4 shadow-sm transition-colors data-[state=selected]:border-primary/50 data-[state=selected]:bg-primary/5"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          {onSelectionChange && (
            <Checkbox
              checked={isSelected}
              onCheckedChange={(checked) => onSelectionChange(checked === true)}
              aria-label={`انتخاب فایل ${file.originalName}`}
            />
          )}

          <FileInfo file={file} />
        </div>

        <div className="shrink-0">
          <FileActions file={file} />
        </div>
      </div>

      {/* Information */}
      <div className="mt-4 space-y-3 border-t border-border pt-4">
        {/* File Type */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <FileText className="size-4" />

            <span>نوع فایل</span>
          </div>

          <FileTypeBadge fileType={file.fileType} mimeType={file.mimeType} />
        </div>

        {/* Created At */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <CalendarDays className="size-4" />

            <span>تاریخ آپلود</span>
          </div>

          <span className="text-sm font-medium text-foreground">
            {formatDate(file.createdAt)}
          </span>
        </div>
      </div>
    </Card>
  );
}
