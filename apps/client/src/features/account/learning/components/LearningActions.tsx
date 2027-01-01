"use client";

import {
  Button,
  DownloadButton,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@repo/ui";

import { MoreHorizontalIcon, Trash2 } from "lucide-react";

import type { UserFileType } from "@repo/schema";

import { useDeleteFile } from "../hooks/useDeleteMyFile";

interface LearningActionsProps {
  file: UserFileType;
  mobile?: boolean;
}

export default function LearningActions({
  file,
  mobile = false,
}: LearningActionsProps) {
  const { deleteFile, isDeleting } = useDeleteFile();

  if (!file.file?._id) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={
            mobile
              ? "size-9 shrink-0 rounded-xl border border-border/60 bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
              : "size-9 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
          }
          aria-label="عملیات فایل"
        >
          <MoreHorizontalIcon className="size-5" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="min-w-44">
        <DropdownMenuItem asChild>
          <DownloadButton
            variant="menu"
            fileId={file.file._id}
            originalName={file.file.originalName ?? "file"}
            source="userFiles"
          />
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          className="text-destructive focus:text-destructive"
          disabled={isDeleting}
          onClick={() => deleteFile(file._id)}
        >
          <Trash2 className="size-4" />
          حذف فایل
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
