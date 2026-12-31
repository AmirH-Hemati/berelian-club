import { Badge } from "@repo/ui";

import { getFileConfig } from "./file-type-config";

interface FileTypeBadgeProps {
  fileType?: string;
  mimeType?: string;
}

export function FileTypeBadge({ fileType, mimeType }: FileTypeBadgeProps) {
  const config = getFileConfig(fileType, mimeType);

  return (
    <Badge
      variant="outline"
      className={`whitespace-nowrap font-medium ${config.badgeClassName}`}
    >
      {config.label}
    </Badge>
  );
}
