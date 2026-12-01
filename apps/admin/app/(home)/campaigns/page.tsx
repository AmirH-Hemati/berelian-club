"use client";

import { useState } from "react";

import { Dialog, DialogTrigger, Spinner } from "@repo/ui";
import { MessageSquareText } from "lucide-react";
import { CreateSmsCampaignDialog } from "@/features/sms-campaigns/components/CreateSmsCampaignDialog";
import { useSmsTemplates } from "@/features/sms-templates/hooks/useSmsTemplates";
import { useCreateSmsCampaign } from "@/features/sms-campaigns/hooks/useCreateSmsCampaign";
import BirthdaySmsTemplateSetting from "@/features/reminders/components/BirthdaySmsTemplateSetting";

export default function SmsCampaignPage() {
  const [open, setOpen] = useState(false);

  const {
    data: templates,
    isLoading: isLoadingTemplates,
    isError,
    error,
    refetch,
  } = useSmsTemplates();

  const isPending = false;

  if (isLoadingTemplates) {
    return <Spinner />;
  }
  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger>
          <MessageSquareText className="size-4" />
          ارسال پیامک گروهی
        </DialogTrigger>

        <CreateSmsCampaignDialog
          open={open}
          onOpenChange={setOpen}
          templates={templates}
          isLoadingTemplates={isLoadingTemplates}
        />
      </Dialog>

      <BirthdaySmsTemplateSetting />
    </>
  );
}
