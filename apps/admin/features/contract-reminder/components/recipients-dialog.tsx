"use client";

import { useMemo, useState } from "react";
import { UsersRound, MessageSquareText } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Button,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@repo/ui";

import { RecipientContractCard } from "./recipient-contract-card";
import { SmsDefaultSettings } from "./sms-default-settings";

import {
  validateRecipients,
  buildSmsPayload,
  validateSmsPayload,
} from "../utils/sms-message";

import type {
  ContractRecipientDraft,
  SmsDefaultSettings as SmsDefaultSettingsType,
  SmsTemplate,
  SmsRecipientPayload,
} from "../types/contract.types";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;

  recipients: ContractRecipientDraft[];
  onChange: (recipients: ContractRecipientDraft[]) => void;

  defaults: SmsDefaultSettingsType;
  onDefaultsChange: (value: SmsDefaultSettingsType) => void;

  templates: SmsTemplate[];
  templatesLoading?: boolean;

  onContinue: (payload: SmsRecipientPayload[]) => void;
}

export function RecipientsDialog({
  open,
  onOpenChange,
  recipients,
  onChange,
  defaults,
  onDefaultsChange,
  templates,
  templatesLoading,
  onContinue,
}: Props) {
  const [tab, setTab] = useState("recipients");

  const recipientsValid = useMemo(
    () => validateRecipients(recipients),
    [recipients],
  );

  const payload = useMemo(
    () => buildSmsPayload(recipients, defaults, templates),
    [recipients, defaults, templates],
  );

  const messagesValid = useMemo(() => validateSmsPayload(payload), [payload]);

  const canContinue = recipientsValid && messagesValid && !templatesLoading;

  const updateRecipient = (updated: ContractRecipientDraft) => {
    onChange(
      recipients.map((recipient) =>
        recipient.contractId === updated.contractId ? updated : recipient,
      ),
    );
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setTab("recipients");
    }

    onOpenChange(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        dir="rtl"
        className="
          flex h-[88dvh] max-h-[900px]
          w-[calc(100vw-2rem)] max-w-[880px]
          flex-col gap-0 overflow-hidden
          rounded-2xl p-0
          sm:max-w-[880px]
        "
      >
        {/* Header */}
        <DialogHeader className="shrink-0 space-y-0 border-b px-5 py-5 sm:px-7">
          <div className="flex items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <UsersRound className="size-5" />
            </div>

            <div className="space-y-1">
              <DialogTitle className="text-lg font-semibold">
                تنظیم گیرندگان پیامک
              </DialogTitle>

              <DialogDescription className="  text-100   sm:  text-200  ">
                مدیریت گیرندگان و متن پیامک قراردادها
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <Tabs
          value={tab}
          onValueChange={setTab}
          className="flex min-h-0 flex-1 flex-col"
        >
          {/* Tabs */}
          <div className="shrink-0 border-b px-5 py-3 sm:px-7">
            <TabsList className="grid h-11 w-full grid-cols-2 rounded-xl">
              <TabsTrigger value="recipients" className="gap-2 rounded-lg">
                <UsersRound className="size-4" />
                گیرندگان قراردادها
              </TabsTrigger>

              <TabsTrigger value="defaults" className="gap-2 rounded-lg">
                <MessageSquareText className="size-4" />
                پیامک‌های پیش‌فرض
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Scrollable content */}
          <div className="min-h-0 flex-1 overflow-y-auto bg-muted/20 px-4 py-5 sm:px-7">
            <TabsContent value="recipients" className="mt-0 space-y-4">
              <div className="flex items-center justify-between">
                <p className="  text-200   text-muted-foreground">
                  قراردادهای انتخاب‌شده
                </p>

                <span className="rounded-full bg-muted px-3 py-1   text-100   font-medium">
                  {recipients.length} قرارداد
                </span>
              </div>

              {/* Single column */}
              <div className="flex flex-col gap-4">
                {recipients.map((recipient) => (
                  <RecipientContractCard
                    key={recipient.contractId}
                    recipient={recipient}
                    onChange={updateRecipient}
                    templates={templates}
                    templatesLoading={templatesLoading}
                  />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="defaults" className="mt-0">
              <SmsDefaultSettings
                value={defaults}
                onChange={onDefaultsChange}
                templates={templates}
                templatesLoading={templatesLoading}
              />
            </TabsContent>
          </div>
        </Tabs>

        {/* Footer */}
        <DialogFooter className="shrink-0 border-t bg-background px-5 py-4 sm:px-7">
          <div className="flex w-full flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="  text-200   font-medium">
                تعداد پیامک‌ها: {payload.length}
              </p>

              {!recipientsValid && (
                <p className="  text-100   text-destructive">
                  گیرندگان و شماره‌های موبایل را تکمیل کنید.
                </p>
              )}

              {recipientsValid && !messagesValid && (
                <p className="  text-100   text-destructive">
                  متن یا قالب پیامک‌ها را مشخص کنید.
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
              >
                بستن
              </Button>

              <Button
                type="button"
                disabled={!canContinue}
                onClick={() => onContinue(payload)}
              >
                بررسی نهایی
              </Button>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
