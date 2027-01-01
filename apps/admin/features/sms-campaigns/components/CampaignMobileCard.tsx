"use client";

import type { SmsCampaign } from "@repo/schema";

import { Card, Checkbox, cn } from "@repo/ui";

import { Activity, UsersRound, UserRound } from "lucide-react";

import { UserInfo } from "@/features/users/components/UserInfo";

import { TemplateNameCell } from "@/features/sms-templates/components/TemplateNameCell";

import { CampaignActions } from "./CampaignActions";
import { CampaignDates } from "./CampaignDates";
import { CampaignRoleBadge } from "./CampaignRoleBadge";
import { CampaignStatusBadge } from "./CampaignStatusBadge";

interface CampaignMobileCardProps {
  campaign: SmsCampaign;
  isSelected?: boolean;
  toggleSelected?: (selected: boolean) => void;
}

export function CampaignMobileCard({
  campaign,
  isSelected = false,
  toggleSelected,
}: CampaignMobileCardProps) {
  return (
    <Card
      dir="rtl"
      data-state={isSelected ? "selected" : undefined}
      className={cn(
        "w-full gap-0 overflow-hidden rounded-xl",
        "border border-border/70 bg-card p-3.5 shadow-sm",
        "transition-colors duration-200",

        "data-[state=selected]:border-primary/50",
        "data-[state=selected]:bg-primary/5",
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          {toggleSelected && (
            <Checkbox
              checked={isSelected}
              onCheckedChange={(checked) => toggleSelected(checked === true)}
              aria-label="انتخاب کمپین"
              className="shrink-0"
            />
          )}

          <div className="min-w-0 flex-1">
            <TemplateNameCell template={campaign.templateSnapshot} />
          </div>
        </div>

        <div className="shrink-0">
          <CampaignActions campaign={campaign} />
        </div>
      </div>

      {/* Campaign Information */}
      <div className="mt-3 space-y-3 border-t border-border/60 pt-3">
        {/* Status */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
            <Activity className="size-4 shrink-0" />

            <span>وضعیت کمپین</span>
          </div>

          <CampaignStatusBadge status={campaign.status} />
        </div>

        {/* Recipient Role */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
            <UsersRound className="size-4 shrink-0" />

            <span>گروه دریافت‌کنندگان</span>
          </div>

          <CampaignRoleBadge role={campaign.recipientRole} />
        </div>

        {/* Dates */}
        <CampaignDates campaign={campaign} />
      </div>

      {/* Creator */}
      <div className="mt-3 flex items-center justify-between gap-3 border-t border-border/60 pt-3">
        <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
          <UserRound className="size-4 shrink-0" />

          <span>ایجادکننده</span>
        </div>

        <div className="min-w-0">
          <UserInfo user={campaign.createdBy} />
        </div>
      </div>
    </Card>
  );
}
