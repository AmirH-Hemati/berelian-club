import { Badge, cn } from "@repo/ui";

const statusConfig: Record<string, { label: string; className: string }> = {
  queued: {
    label: "در صف ارسال",
    className: "bg-yellow-100 text-yellow-700",
  },
  processing: {
    label: "در حال ارسال",
    className: "bg-blue-100 text-blue-700",
  },
  sent: {
    label: "ارسال شده",
    className: "bg-green-100 text-green-700",
  },
  delivered: {
    label: "تحویل داده شده",
    className: "bg-emerald-100 text-emerald-700",
  },
  failed: {
    label: "ناموفق",
    className: "bg-red-100 text-red-700",
  },
};

export function CampaignStatusBadge({ status }: { status?: string | null }) {
  const config = status ? statusConfig[status] : undefined;

  return (
    <Badge
      variant="secondary"
      className={cn("whitespace-nowrap border-0", config?.className)}
    >
      {config?.label ?? status ?? "نامشخص"}
    </Badge>
  );
}
