"use client";

import { cn } from "@repo/ui";
import { axiosInstance } from "@repo/auth";
import { Download, FileText, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "react-toastify";

type Props = {
  fileId: string;
  originalName: string;
  source?: "files" | "userFiles";
  size?: string;
  isOwn?: boolean;
  variant?: "card" | "menu";
};

export default function DownloadButton({
  fileId,
  originalName,
  source = "files",
  size,
  isOwn = false,
  variant = "card",
}: Props) {
  const [isDownloading, setIsDownloading] = useState(false);

  async function handleDownload() {
    if (isDownloading) return;

    setIsDownloading(true);
    let blobUrl: string | undefined;

    try {
      const endpoint =
        source === "userFiles"
          ? `/userFiles/downloadById/${fileId}`
          : `/files/downloadById/${fileId}`;

      const { data } = await axiosInstance.get(endpoint, {
        responseType: "blob",
      });

      blobUrl = URL.createObjectURL(data);

      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = originalName;

      document.body.appendChild(link);
      link.click();
      link.remove();

      toast.success("دانلود فایل شروع شد");
    } catch {
      toast.error("دانلود فایل ناموفق بود");
    } finally {
      setIsDownloading(false);

      if (blobUrl) {
        const url = blobUrl;
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    }
  }

  // Dropdown menu variant
  if (variant === "menu") {
    return (
      <button
        type="button"
        onClick={handleDownload}
        disabled={isDownloading}
        className="flex w-full items-center gap-2"
        aria-label={`دانلود ${originalName}`}
      >
        {isDownloading ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Download className="size-4" />
        )}

        <span>{isDownloading ? "در حال دانلود..." : "دانلود فایل"}</span>
      </button>
    );
  }

  // Default card variant
  return (
    <button
      type="button"
      dir="rtl"
      onClick={handleDownload}
      disabled={isDownloading}
      aria-label={`دانلود ${originalName}`}
      title={originalName}
      className={cn(
        "group flex w-full min-w-0 max-w-[320px] items-center gap-3",
        "rounded-2xl border p-3 text-right transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        "disabled:cursor-wait",
        isOwn
          ? "border-white/20 bg-white/10 hover:bg-white/20"
          : "border-border bg-background/70 hover:bg-background",
      )}
    >
      <span
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-xl",
          isOwn ? "bg-white/15" : "bg-primary/10 text-primary",
        )}
      >
        <FileText className="size-5" />
      </span>

      <span className="min-w-0 flex-1">
        <span dir="auto" className="block truncate text-200 font-semibold">
          {originalName}
        </span>

        <span
          className={cn(
            "mt-1 flex items-center gap-1.5 text-100",
            isOwn ? "opacity-75" : "text-muted-foreground",
          )}
        >
          {size && (
            <>
              <span dir="ltr">{size}</span>
              <span aria-hidden="true">·</span>
            </>
          )}

          <span>{isDownloading ? "در حال دانلود" : "فایل"}</span>
        </span>
      </span>

      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-full",
          "transition-colors",
          isOwn
            ? "bg-white/15 group-hover:bg-white/25"
            : "bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary",
        )}
      >
        {isDownloading ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Download className="size-4" />
        )}
      </span>
    </button>
  );
}
