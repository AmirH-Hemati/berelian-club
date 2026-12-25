"use client";

import { useState } from "react";
import {
  Search,
  FileIcon,
  ImageIcon,
  VideoIcon,
  FileTextIcon,
} from "lucide-react";
import {
  Input,
  Tabs,
  TabsList,
  TabsTrigger,
  ScrollArea,
  RadioGroup,
  RadioGroupItem,
  Badge,
  cn,
  Spinner,
} from "@repo/ui";
import { formatFileSize } from "@/utils/helper";
import { FileType } from "@repo/schema";
import { useFiles } from "../hooks/useFiles";
import { PaginationControls } from "./PaginationControls";

interface FileSelectorProps {
  selectedFileId: string | null;
  onSelect: (fileId: string) => void;
}

export function FileSelector({ selectedFileId, onSelect }: FileSelectorProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const { files, pagination, isLoading } = useFiles();

  const getFileIcon = (fileType: string) => {
    switch (fileType) {
      case "image":
        return <ImageIcon className="size-5 text-blue-500" />;
      case "video":
        return <VideoIcon className="size-5 text-purple-500" />;
      case "document":
        return <FileTextIcon className="size-5 text-green-500" />;
      default:
        return <FileIcon className="size-5 text-gray-500" />;
    }
  };

  const getFileTypeLabel = (fileType: string) => {
    switch (fileType) {
      case "image":
        return "تصویر";
      case "video":
        return "ویدئو";
      case "document":
        return "مستند";
      default:
        return "سایر";
    }
  };

  if (isLoading) return <Spinner />;

  const selectedFile = files?.find((f: FileType) => f._id === selectedFileId);

  return (
    <div className="w-full min-w-0 space-y-3 overflow-hidden">
      {/* <div className="relative min-w-0">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />

        <Input
          placeholder="جستجوی فایل..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full min-w-0 pr-9"
        />
      </div> */}

      {/* <Tabs defaultValue="all" className="w-full min-w-0">
        <TabsList className="w-full">
          <TabsTrigger value="all" className="flex-1">
            همه
          </TabsTrigger>
          <TabsTrigger value="image" className="flex-1">
            تصاویر
          </TabsTrigger>
          <TabsTrigger value="video" className="flex-1">
            ویدئوها
          </TabsTrigger>
          <TabsTrigger value="document" className="flex-1">
            مستندات
          </TabsTrigger>
        </TabsList>
      </Tabs> */}

      <ScrollArea className="w-full min-w-0 h-72 border rounded-lg p-2 overflow-hidden [&_[data-radix-scroll-area-viewport]>div]:!block">
        {files?.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
            <FileIcon className="size-12 mb-2 opacity-50" />
            <p>هیچ فایلی یافت نشد</p>
          </div>
        ) : (
          <RadioGroup
            value={selectedFileId ?? ""}
            onValueChange={onSelect}
            className="w-full min-w-0"
          >
            <div className="w-full min-w-0 space-y-2">
              {files?.map((file: FileType) => (
                <div
                  key={file._id}
                  className={cn(
                    "w-full min-w-0 overflow-hidden",
                    "flex items-center p-3 rounded-lg border cursor-pointer transition-all hover:bg-muted/50",
                    selectedFileId === file._id &&
                      "border-primary bg-primary/5 ring-2 ring-primary/20",
                  )}
                  onClick={() => onSelect(file._id)}
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <RadioGroupItem
                      value={file._id}
                      id={file._id}
                      className="shrink-0"
                    />

                    <div className="shrink-0">{getFileIcon(file.fileType)}</div>

                    <div className="flex-1 min-w-0 overflow-hidden">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="flex-1 min-w-0 truncate text-300 font-medium"
                          title={file.originalName}
                        >
                          {file.originalName}
                        </span>

                        <Badge
                          variant="secondary"
                          className="shrink-0 text-100"
                        >
                          {getFileTypeLabel(file.fileType)}
                        </Badge>
                      </div>

                      <div className="mt-1 text-100 text-muted-foreground">
                        <span>حجم: {formatFileSize(file.size)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </RadioGroup>
        )}
      </ScrollArea>

      <PaginationControls
        page={pagination.page}
        totalPages={pagination.totalPages}
      />

      {selectedFileId && (
        <div className="min-w-0 overflow-hidden p-3 bg-primary/10 rounded-lg">
          <p className="text-200 font-medium text-primary">فایل انتخاب شده:</p>

          <p
            className="w-full truncate text-200"
            title={selectedFile?.originalName}
          >
            {selectedFile?.originalName}
          </p>
        </div>
      )}
    </div>
  );
}
