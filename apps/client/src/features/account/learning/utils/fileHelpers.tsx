import { Badge } from "@repo/ui";

import { FileIcon, FileTextIcon, ImageIcon, VideoIcon } from "lucide-react";

export const getFileTypeBadge = (fileType?: string, mimeType?: string) => {
  if (fileType === "image" || mimeType?.startsWith("image/")) {
    return (
      <Badge className="border-0 bg-blue-100 text-blue-700 hover:bg-blue-100">
        تصویر
      </Badge>
    );
  }

  if (fileType === "video" || mimeType?.startsWith("video/")) {
    return (
      <Badge className="border-0 bg-purple-100 text-purple-700 hover:bg-purple-100">
        ویدئو
      </Badge>
    );
  }

  if (fileType === "document" || mimeType?.includes("pdf")) {
    return (
      <Badge className="border-0 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
        سند و فایل
      </Badge>
    );
  }

  return <Badge variant="secondary">سایر فایل‌ها</Badge>;
};

export const getFileIcon = (fileType?: string) => {
  switch (fileType) {
    case "image":
      return <ImageIcon className="size-5 text-blue-500" />;

    case "video":
      return <VideoIcon className="size-5 text-purple-500" />;

    case "document":
      return <FileTextIcon className="size-5 text-emerald-600" />;

    default:
      return <FileIcon className="size-5 text-muted-foreground" />;
  }
};
