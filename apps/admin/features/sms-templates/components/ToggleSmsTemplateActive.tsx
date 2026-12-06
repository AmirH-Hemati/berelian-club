"use client";

import { DropdownMenuItem } from "@repo/ui";
import { Power } from "lucide-react";
import { useToggleSmsTemplateActive } from "../hooks/useToggleSmsTemplateActive";

interface Props {
  templateId: string;
  isActive: boolean;
}

export function ToggleSmsTemplateActive({ templateId, isActive }: Props) {
  const { mutate, isPending } = useToggleSmsTemplateActive();

  return (
    <DropdownMenuItem
      disabled={isPending}
      onSelect={() => mutate(templateId)}
      className="flex cursor-pointer items-center"
    >
      <Power className="size-4" />

      {isActive ? "غیرفعال کردن قالب" : "فعال کردن قالب"}
    </DropdownMenuItem>
  );
}
