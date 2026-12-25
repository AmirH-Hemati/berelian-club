"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Button,
} from "@repo/ui";

import { FileSelector } from "./FileSelector";
import { useSendFileToUsers } from "../hooks/useSendFileToUsers";

interface SendFileToUsersModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedIds: string[];
  onSuccess?: () => void;
}

export function SendFileToUsersModal({
  open,
  onOpenChange,
  selectedIds,
  onSuccess,
}: SendFileToUsersModalProps) {
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);

  const { sendFileToUsers, isSending } = useSendFileToUsers();

  const handleSend = () => {
    if (!selectedFileId || !selectedIds.length) return;

    sendFileToUsers(
      {
        fileId: selectedFileId,
        userIds: selectedIds,
      },
      {
        onSuccess: () => {
          setSelectedFileId(null);
          onOpenChange(false);
          onSuccess?.();
        },
      },
    );
  };

  const handleOpenChange = (value: boolean) => {
    if (isSending) return;

    if (!value) {
      setSelectedFileId(null);
    }

    onOpenChange(value);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="
          flex flex-col
          w-[calc(100%-2rem)]
          max-w-md
          min-w-0
          max-h-[90vh]
          overflow-hidden
        "
      >
        <DialogHeader className="shrink-0">
          <DialogTitle>ارسال فایل به کاربران</DialogTitle>
        </DialogHeader>

        <div className="min-w-0 text-sm text-muted-foreground">
          تعداد کاربران انتخاب‌شده: {selectedIds.length}
        </div>

        <div
          className="
            min-h-0 min-w-0
            max-h-[60vh]
            overflow-y-auto
            overflow-x-hidden
          "
        >
          <FileSelector
            selectedFileId={selectedFileId}
            onSelect={setSelectedFileId}
          />
        </div>

        <DialogFooter className="shrink-0">
          <Button
            variant="outline"
            disabled={isSending}
            onClick={() => handleOpenChange(false)}
          >
            انصراف
          </Button>

          <Button
            disabled={!selectedFileId || !selectedIds.length || isSending}
            onClick={handleSend}
          >
            {isSending ? "در حال ارسال..." : "ارسال فایل"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
