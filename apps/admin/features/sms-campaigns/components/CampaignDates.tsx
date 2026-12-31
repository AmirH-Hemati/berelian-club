import { formatDate } from "@/utils/helper";
import type { SmsCampaign } from "@repo/schema";

export function CampaignDates({ campaign }: { campaign: SmsCampaign }) {
  return (
    <div className="space-y-1 text-xs">
      <div className="flex items-center gap-2">
        <span className="text-muted-foreground">ایجاد:</span>

        <span>{formatDate(campaign.createdAt)}</span>
      </div>

      {campaign?.startedAt && (
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">ارسال:</span>

          <span>{formatDate(campaign?.startedAt)}</span>
        </div>
      )}
    </div>
  );
}
