"use client";

import { Button } from "@repo/ui";
import { MessageSquare, FileUp, X, Users } from "lucide-react";

interface BulkActionsProps {
  selectedIds: string[];
  onClear: () => void;
  onSendSms: () => void;
  onSendFile: () => void;
}

export default function BulkActions({
  selectedIds,
  onClear,
  onSendSms,
  onSendFile,
}: BulkActionsProps) {
  if (selectedIds.length === 0) return null;

  return (
    <div
      dir="rtl"
      className="flex flex-wrap items-center justify-between gap-3
                 rounded-lg border border-primary/20
                 bg-primary/5 p-3"
    >
      <div className="flex items-center gap-2">
        <Users className="size-5 text-primary" />

        <span className="text-sm font-medium">
          {selectedIds.length.toLocaleString("fa-IR")} کاربر انتخاب شده
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {/* <Button size="sm" className="h-8" variant="outline" onClick={onSendSms}>
          <MessageSquare className="ml-2 size-4" />
          ارسال پیامک
        </Button> */}

        <Button
          size="sm"
          className="h-8"
          variant="outline"
          onClick={onSendFile}
        >
          <FileUp className="ml-2 size-4" />
          ارسال فایل
        </Button>

        <Button size="sm" className="h-8" variant="ghost" onClick={onClear}>
          <X className="ml-2 size-4" />
          لغو انتخاب
        </Button>
      </div>
    </div>
  );
}
