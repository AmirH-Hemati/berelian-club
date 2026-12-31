"use client";

import type { SmsCampaign } from "@repo/schema";

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@repo/ui";

import { Eye, MoreHorizontal } from "lucide-react";
import Link from "next/link";

import { DeleteSmsCampaignDialog } from "./DeleteSmsCampaignDialog";

export function CampaignActions({ campaign }: { campaign: SmsCampaign }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-9 shrink-0 rounded-lg"
          aria-label="عملیات کمپین"
        >
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>عملیات کمپین</DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuItem asChild>
          <Link
            href={`/smsCampaigns/${campaign._id}`}
            className="flex cursor-pointer items-center gap-2"
          >
            <Eye className="size-4" />
            مشاهده جزئیات
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem variant="destructive" asChild>
          <DeleteSmsCampaignDialog campaignId={campaign._id} />
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
