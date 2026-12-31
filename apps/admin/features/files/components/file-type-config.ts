import type { LucideIcon } from "lucide-react";

import {
  File,
  FileText,
  Image,
  Video,
} from "lucide-react";

type FileCategory = "image" | "video" | "document" | "default";

interface FileConfig {
  label: string;
  icon: LucideIcon;
  iconClassName: string;
  badgeClassName: string;
}

export const FILE_TYPE_CONFIG: Record<FileCategory, FileConfig> = {
  image: {
    label: "تصویر",
    icon: Image,
    iconClassName: "text-blue-500",
    badgeClassName:
      "border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },
  video: {
    label: "ویدئو",
    icon: Video,
    iconClassName: "text-purple-500",
    badgeClassName:
      "border-purple-500/20 bg-purple-500/10 text-purple-600 dark:text-purple-400",
  },
  document: {
    label: "سند",
    icon: FileText,
    iconClassName: "text-emerald-500",
    badgeClassName:
      "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  default: {
    label: "سایر",
    icon: File,
    iconClassName: "text-muted-foreground",
    badgeClassName: "border-border bg-muted text-muted-foreground",
  },
};

export function getFileConfig(
  fileType?: string,
  mimeType?: string,
): FileConfig {
  if (mimeType?.startsWith("image/") || fileType === "image") {
    return FILE_TYPE_CONFIG.image;
  }

  if (mimeType?.startsWith("video/") || fileType === "video") {
    return FILE_TYPE_CONFIG.video;
  }

  if (
    mimeType?.includes("pdf") ||
    mimeType?.includes("document") ||
    fileType === "document"
  ) {
    return FILE_TYPE_CONFIG.document;
  }

  return FILE_TYPE_CONFIG.default;
}