"use client";

import { useState } from "react";

import {
  Plus,
  Trash2,
  Users,
  ChevronDown,
  UserRoundPlus,
  MessageSquareText,
} from "lucide-react";

import { Badge, Button, Input, Label, Card, CardContent, cn } from "@repo/ui";

import type {
  ReminderExtraRecipient,
  SmsTemplate,
} from "../types/reminder.types";

import { SmsMessageEditor } from "./SmsMessageTemplateEditor";

type Props = {
  value: ReminderExtraRecipient[];

  onChange: (value: ReminderExtraRecipient[]) => void;

  templateId: string | null;

  onTemplateChange: (templateId: string | null) => void;

  templates: SmsTemplate[];

  templatesLoading?: boolean;

  disabled?: boolean;
};

function createRecipient(): ReminderExtraRecipient {
  return {
    id: crypto.randomUUID(),
    name: "",
    phoneNumber: "",
  };
}

export function ReminderExtraRecipients({
  value,
  onChange,
  templateId,
  onTemplateChange,
  templates,
  templatesLoading = false,
  disabled = false,
}: Props) {
  const [expanded, setExpanded] = useState(false);

  const updateRecipient = (
    id: string,
    changes: Partial<ReminderExtraRecipient>,
  ) => {
    onChange(
      value.map((recipient) =>
        recipient.id === id ? { ...recipient, ...changes } : recipient,
      ),
    );
  };

  const addRecipient = () => {
    onChange([...value, createRecipient()]);
    setExpanded(true);
  };

  const removeRecipient = (id: string) => {
    const nextRecipients = value.filter((recipient) => recipient.id !== id);

    onChange(nextRecipients);

    if (nextRecipients.length === 0) {
      onTemplateChange(null);
    }
  };

  return (
    <div dir="rtl" className="space-y-3">
      {/* عنوان بخش گیرندگان اضافه */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="
          flex w-full items-center justify-between gap-3
          rounded-xl border bg-card p-4 text-right
          transition-colors hover:bg-muted/40
          disabled:cursor-not-allowed disabled:opacity-60
        "
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Users className="size-5" />
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-200 font-semibold">گیرندگان اضافه</span>

              <Badge variant="secondary">اختیاری</Badge>

              {value.length > 0 && (
                <Badge variant="outline">
                  {value.length.toLocaleString("fa-IR")} نفر
                </Badge>
              )}
            </div>

            <p className="text-100 leading-6 text-muted-foreground">
              ارسال پیامک به شماره‌های دیگری که مشخص می‌کنید.
            </p>
          </div>
        </div>

        <ChevronDown
          className={cn(
            "size-5 shrink-0 text-muted-foreground transition-transform",
            expanded && "rotate-180",
          )}
        />
      </button>

      {expanded && (
        <div className="space-y-4 rounded-xl border bg-muted/20 p-3 sm:p-4">
          {/* لیست گیرندگان */}
          <div className="space-y-3">
            {value.map((recipient, index) => (
              <Card key={recipient.id} className="overflow-hidden">
                <CardContent className="space-y-4 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Users className="size-4" />
                      </div>

                      <span className="text-200 font-semibold">
                        گیرنده {(index + 1).toLocaleString("fa-IR")}
                      </span>
                    </div>

                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      disabled={disabled}
                      onClick={() => removeRecipient(recipient.id)}
                      className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                      aria-label="حذف گیرنده"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor={`recipient-name-${recipient.id}`}>
                        نام گیرنده
                      </Label>

                      <Input
                        id={`recipient-name-${recipient.id}`}
                        value={recipient.name}
                        disabled={disabled}
                        placeholder="مثلاً علی رضایی"
                        onChange={(event) =>
                          updateRecipient(recipient.id, {
                            name: event.target.value,
                          })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor={`recipient-phone-${recipient.id}`}>
                        شماره موبایل
                      </Label>

                      <Input
                        id={`recipient-phone-${recipient.id}`}
                        value={recipient.phoneNumber}
                        disabled={disabled}
                        dir="ltr"
                        inputMode="tel"
                        placeholder="09123456789"
                        onChange={(event) =>
                          updateRecipient(recipient.id, {
                            phoneNumber: event.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* افزودن گیرنده */}
          <Button
            type="button"
            variant="outline"
            className="w-full gap-2 border-dashed"
            disabled={disabled}
            onClick={addRecipient}
          >
            <UserRoundPlus className="size-4" />
            افزودن گیرنده جدید
            <Plus className="size-4" />
          </Button>

          {value.length === 0 && (
            <p className="text-center text-100 text-muted-foreground">
              هنوز گیرنده اضافه‌ای تعریف نکرده‌اید.
            </p>
          )}

          {/* قالب مشترک گیرندگان اضافه */}
          {value.length > 0 && (
            <Card>
              <CardContent className="space-y-4 p-4">
                <div className="flex items-center gap-2">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <MessageSquareText className="size-4" />
                  </div>

                  <div className="space-y-1">
                    <p className="text-200 font-semibold">
                      قالب پیامک گیرندگان اضافه
                    </p>

                    <p className="text-100 leading-5 text-muted-foreground">
                      این قالب برای تمام گیرندگان اضافه استفاده می‌شود.
                    </p>
                  </div>
                </div>

                <SmsMessageEditor
                  value={templateId}
                  onChange={onTemplateChange}
                  templates={templates}
                  templatesLoading={templatesLoading}
                  disabled={disabled}
                />
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
