"use client";

import type { FileType } from "@repo/schema";

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DownloadButton,
} from "@repo/ui";

import { MoreHorizontal, Trash2 } from "lucide-react";

import { useDeleteFile } from "../hooks/useDeleteFile";

interface FileActionsProps {
  file: FileType;
}

export function FileActions({ file }: FileActionsProps) {
  const { deleteFile, isDeleting } = useDeleteFile();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-9 shrink-0 rounded-lg"
          aria-label="عملیات فایل"
        >
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel>عملیات فایل</DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuItem asChild>
          <DownloadButton
            variant="menu"
            fileId={file._id}
            originalName={file.originalName}
          />
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          variant="destructive"
          disabled={isDeleting}
          onSelect={() => deleteFile(file._id)}
        >
          <Trash2 className="size-4" />
          حذف فایل
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
