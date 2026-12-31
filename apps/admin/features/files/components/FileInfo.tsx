import type { FileType } from "@repo/schema";

import { formatFileSize } from "@/utils/helper";

import { getFileConfig } from "./file-type-config";

interface FileInfoProps {
  file: FileType;
}

export function FileInfo({ file }: FileInfoProps) {
  const config = getFileConfig(file.fileType, file.mimeType);
  const Icon = config.icon;

  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/40">
        <Icon className={`size-5 ${config.iconClassName}`} />
      </div>

      <div className="min-w-0">
        <p
          className="truncate text-200 font-semibold text-foreground"
          title={file.originalName}
        >
          {file.originalName}
        </p>

        <p className="mt-1 text-100 text-muted-foreground">
          {formatFileSize(file.size)}
        </p>
      </div>
    </div>
  );
}
