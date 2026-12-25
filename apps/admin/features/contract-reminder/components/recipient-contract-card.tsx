"use client";

import { useState } from "react";

import { Button, Input, Label } from "@repo/ui";

import {
  Plus,
  Trash2,
  UserRound,
  Phone,
  CalendarDays,
  MessageSquareText,
  UsersRound,
  ChevronDown,
  RotateCcw,
} from "lucide-react";

import { SmsMessageEditor } from "./sms-message-editor";

import { createMessageConfig } from "../utils/sms-message";

import type {
  ContractRecipientDraft,
  ExtraPhone,
  SmsTemplate,
} from "../types/contract.types";

interface Props {
  recipient: ContractRecipientDraft;

  onChange: (recipient: ContractRecipientDraft) => void;

  templates: SmsTemplate[];

  templatesLoading?: boolean;
}

export function RecipientContractCard({
  recipient,
  onChange,
  templates,
  templatesLoading,
}: Props) {
  const [memberEditorOpen, setMemberEditorOpen] = useState(false);

  const updateRecipient = (changes: Partial<ContractRecipientDraft>) => {
    onChange({
      ...recipient,
      ...changes,
    });
  };

  const addExtraPhone = () => {
    const newPhone: ExtraPhone = {
      id: crypto.randomUUID(),
      name: "",
      phoneNumber: "",
      messageConfig: null,
    };

    updateRecipient({
      extraPhones: [...recipient.extraPhones, newPhone],
    });
  };

  const updateExtraPhone = (id: string, changes: Partial<ExtraPhone>) => {
    updateRecipient({
      extraPhones: recipient.extraPhones.map((phone) =>
        phone.id === id ? { ...phone, ...changes } : phone,
      ),
    });
  };

  const removeExtraPhone = (id: string) => {
    updateRecipient({
      extraPhones: recipient.extraPhones.filter((phone) => phone.id !== id),
    });
  };

  const toggleMemberEditor = () => {
    if (!memberEditorOpen && !recipient.memberMessageConfig) {
      updateRecipient({
        memberMessageConfig: createMessageConfig(),
      });
    }

    setMemberEditorOpen(!memberEditorOpen);
  };

  return (
    <article
      dir="rtl"
      className="
        overflow-hidden rounded-2xl
        border border-border/70
        bg-card text-card-foreground
        shadow-sm
      "
    >
      {/* Contract header */}
      <div className="flex items-start gap-3 px-4 py-4 sm:px-5">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <UserRound className="size-5" />
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          <h3 className="truncate text-base font-semibold">
            {recipient.userName}
          </h3>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1   text-100   text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5" />
              پایان قرارداد: {recipient.endDate || "نامشخص"}
            </span>

            <span>
              شناسه: <span dir="ltr">{recipient.contractId.slice(0, 6)}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Member */}
      <div className="border-t border-border/60 px-4 py-4 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <Phone className="size-4" />
            </div>

            <div className="space-y-1">
              <p className="  text-100   text-muted-foreground">
                موبایل سرمایه‌گذار
              </p>

              <p
                dir="ltr"
                className="text-right   text-200   font-medium tabular-nums"
              >
                {recipient.memberPhone || "ثبت نشده"}
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="gap-2 text-muted-foreground hover:text-foreground"
            disabled={!recipient.includeMember}
            onClick={toggleMemberEditor}
          >
            <MessageSquareText className="size-4" />

            {recipient.memberMessageConfig
              ? "ویرایش پیامک اختصاصی"
              : "پیامک اختصاصی"}

            <ChevronDown
              className={`size-4 transition-transform ${
                memberEditorOpen ? "rotate-180" : ""
              }`}
            />
          </Button>
        </div>

        {!recipient.memberMessageConfig && (
          <p className="mt-2   text-100   text-muted-foreground">
            استفاده از پیامک پیش‌فرض اعضا
          </p>
        )}

        {memberEditorOpen && recipient.memberMessageConfig && (
          <div className="mt-4 space-y-3 rounded-xl border bg-muted/20 p-3 sm:p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="  text-200   font-medium">
                متن پیامک اختصاصی
              </span>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="gap-1.5   text-100   text-muted-foreground"
                onClick={() => {
                  updateRecipient({
                    memberMessageConfig: null,
                  });

                  setMemberEditorOpen(false);
                }}
              >
                <RotateCcw className="size-3.5" />
                بازگشت به پیش‌فرض
              </Button>
            </div>

            <SmsMessageEditor
              value={recipient.memberMessageConfig}
              templates={templates}
              templatesLoading={templatesLoading}
              previewRecipient={recipient}
              previewRecipientName={recipient.userName}
              onChange={(memberMessageConfig) =>
                updateRecipient({ memberMessageConfig })
              }
            />
          </div>
        )}
      </div>

      {/* Extra recipients */}
      <div className="border-t border-border/60 bg-muted/20 px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <UsersRound className="size-4 text-muted-foreground" />

            <span className="  text-200   font-medium">گیرندگان اضافه</span>

            {recipient.extraPhones.length > 0 && (
              <span className="rounded-full bg-muted px-2 py-0.5   text-100   text-muted-foreground">
                {recipient.extraPhones.length}
              </span>
            )}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5 bg-background"
            onClick={addExtraPhone}
          >
            <Plus className="size-4" />
            افزودن شماره
          </Button>
        </div>

        {recipient.extraPhones.length > 0 && (
          <div className="mt-4 space-y-3">
            {recipient.extraPhones.map((phone, index) => (
              <div
                key={phone.id}
                className="space-y-3 rounded-xl border bg-background p-3 sm:p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="  text-200   font-medium">
                    گیرنده {index + 1}
                  </span>

                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="size-8 text-muted-foreground hover:text-destructive"
                    onClick={() => removeExtraPhone(phone.id)}
                    aria-label={`حذف گیرنده ${index + 1}`}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor={`name-${phone.id}`}>نام گیرنده</Label>

                    <Input
                      id={`name-${phone.id}`}
                      value={phone.name}
                      placeholder="نام و نام خانوادگی"
                      onChange={(event) =>
                        updateExtraPhone(phone.id, {
                          name: event.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor={`phone-${phone.id}`}>شماره موبایل</Label>

                    <Input
                      id={`phone-${phone.id}`}
                      dir="ltr"
                      inputMode="tel"
                      value={phone.phoneNumber}
                      placeholder="09xxxxxxxxx"
                      onChange={(event) =>
                        updateExtraPhone(phone.id, {
                          phoneNumber: event.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="  text-100   text-muted-foreground">
                    {phone.messageConfig ? "پیامک اختصاصی" : "پیامک پیش‌فرض"}
                  </span>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="gap-1.5"
                    onClick={() =>
                      updateExtraPhone(phone.id, {
                        messageConfig: phone.messageConfig
                          ? null
                          : createMessageConfig(),
                      })
                    }
                  >
                    <MessageSquareText className="size-4" />

                    {phone.messageConfig
                      ? "بازگشت به پیش‌فرض"
                      : "پیامک اختصاصی"}
                  </Button>
                </div>

                {phone.messageConfig && (
                  <div className="rounded-lg border bg-muted/20 p-3">
                    <SmsMessageEditor
                      value={phone.messageConfig}
                      templates={templates}
                      templatesLoading={templatesLoading}
                      previewRecipient={recipient}
                      previewRecipientName={phone.name}
                      onChange={(messageConfig) =>
                        updateExtraPhone(phone.id, {
                          messageConfig,
                        })
                      }
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
