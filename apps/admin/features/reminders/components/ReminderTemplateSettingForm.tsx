"use client";

import { useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Loader2,
  MessageSquareText,
  RefreshCw,
} from "lucide-react";

import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Switch,
  cn,
} from "@repo/ui";

import type { ReminderConfig } from "../config/reminders.config";
import type {
  ReminderTemplateSetting,
  SmsTemplate,
} from "../types/reminder.types";

import { useUpdateReminderSetting } from "../hooks/use-reminder-settings";

import { useSmsTemplates } from "@/features/sms-templates/hooks/useSmsTemplates";
import { SmsTemplatePreview } from "@/features/sms-templates/components/SmsTemplatePreview";

type Props = {
  reminder: ReminderConfig;
  setting?: ReminderTemplateSetting;
  onSaved: () => void;
  onCancel: () => void;
};

function getTemplateId(
  template: SmsTemplate | string | null | undefined,
): string | null {
  if (!template) return null;

  return typeof template === "string" ? template : template._id;
}

export default function ReminderTemplateSettingForm({
  reminder,
  setting,
  onSaved,
  onCancel,
}: Props) {
  const savedTemplateId = getTemplateId(setting?.smsTemplate);
  const savedIsActive = setting?.isActive ?? false;

  const [selectedId, setSelectedId] = useState<string | null>(savedTemplateId);

  const [isActive, setIsActive] = useState(savedIsActive);

  const { templates, isLoading, isError, refetch } = useSmsTemplates();

  const mutation = useUpdateReminderSetting();

  const selectedTemplate = templates?.find(
    (template: SmsTemplate) => template._id === selectedId,
  );

  const isDirty = selectedId !== savedTemplateId || isActive !== savedIsActive;

  const canSave =
    !!selectedId &&
    !!selectedTemplate?.isActive &&
    isDirty &&
    !mutation.isPending;

  const handleSave = () => {
    if (!canSave || !selectedId) return;

    mutation.mutate(
      {
        type: reminder.type,
        data: {
          smsTemplateId: selectedId,
          isActive,
        },
      },
      {
        onSuccess: onSaved,
      },
    );
  };

  const handlePick = (template: SmsTemplate) => {
    if (!template.isActive || mutation.isPending) return;

    setSelectedId(template._id);
    mutation.reset();
  };

  if (isLoading) {
    return (
      <div
        dir="rtl"
        className="flex min-h-64 items-center justify-center gap-2   text-200   text-muted-foreground"
      >
        <Loader2 className="size-5 animate-spin" />
        در حال دریافت قالب‌های پیامکی...
      </div>
    );
  }

  if (isError) {
    return (
      <Alert dir="rtl" variant="destructive">
        <AlertCircle className="size-4" />

        <AlertDescription className="space-y-3">
          <p>دریافت قالب‌های پیامکی با خطا مواجه شد.</p>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetch()}
          >
            <RefreshCw className="ml-2 size-4" />
            تلاش مجدد
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div dir="rtl" className="space-y-5">
      {/* وضعیت ارسال خودکار */}
      <div className="flex items-center justify-between gap-4 rounded-xl border bg-muted/30 p-4">
        <div className="space-y-1">
          <p className="  text-200   font-semibold">ارسال خودکار پیامک</p>

          <p className="  text-100   leading-6 text-muted-foreground">
            با فعال کردن این گزینه، پیامک این رویداد به‌صورت خودکار ارسال
            می‌شود.
          </p>
        </div>

        <Switch
          checked={isActive}
          disabled={mutation.isPending}
          onCheckedChange={(checked) => {
            setIsActive(checked);
            mutation.reset();
          }}
          aria-label="فعال بودن ارسال خودکار"
        />
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* انتخاب قالب */}
        <Card>
          <CardHeader className="space-y-1 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-base">انتخاب قالب پیامک</CardTitle>

              <Badge variant="secondary">
                {templates.length.toLocaleString("fa-IR")} قالب
              </Badge>
            </div>

            <CardDescription className="  text-100   leading-6">
              یکی از قالب‌های فعال را برای این رویداد انتخاب کنید.
            </CardDescription>
          </CardHeader>

          <CardContent className="max-h-[420px] space-y-2.5 overflow-y-auto p-4 pt-0 sm:p-5 sm:pt-0">
            {templates.length === 0 && (
              <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-10 text-center">
                <MessageSquareText className="size-9 text-muted-foreground" />

                <p className="  text-200   text-muted-foreground">
                  هنوز قالب پیامکی ایجاد نشده است.
                </p>
              </div>
            )}

            {templates.map((template: SmsTemplate) => {
              const isPicked = selectedId === template._id;
              const isSaved = savedTemplateId === template._id;

              return (
                <button
                  key={template._id}
                  type="button"
                  disabled={!template.isActive || mutation.isPending}
                  onClick={() => handlePick(template)}
                  aria-pressed={isPicked}
                  className={cn(
                    "flex w-full items-start gap-3 rounded-xl border p-3.5 text-right transition-colors",
                    isPicked
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/40 hover:bg-muted/40",
                    !template.isActive && "cursor-not-allowed opacity-50",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border",
                      isPicked
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-muted-foreground/40",
                    )}
                  >
                    {isPicked && <Check className="size-3" />}
                  </span>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="  text-200   font-semibold">
                        {template.name}
                      </span>

                      {isSaved && (
                        <Badge variant="outline" className="text-[10px]">
                          قالب فعلی
                        </Badge>
                      )}

                      {!template.isActive && (
                        <Badge variant="secondary" className="text-[10px]">
                          غیرفعال
                        </Badge>
                      )}
                    </div>

                    <p className="line-clamp-2 whitespace-pre-wrap break-words   text-100   leading-6 text-muted-foreground">
                      {template.content}
                    </p>
                  </div>
                </button>
              );
            })}
          </CardContent>
        </Card>

        {/* پیش‌نمایش */}
        <aside className="space-y-3">
          <SmsTemplatePreview
            content={selectedTemplate?.content ?? ""}
            name={selectedTemplate?.name}
          />

          {isDirty && (
            <Alert>
              <AlertCircle className="size-4" />

              <AlertDescription className="  text-100   leading-6">
                تغییرات شما هنوز ذخیره نشده‌اند.
              </AlertDescription>
            </Alert>
          )}

          {mutation.isError && (
            <Alert variant="destructive">
              <AlertCircle className="size-4" />

              <AlertDescription className="  text-100   leading-6">
                ذخیره تنظیمات با خطا مواجه شد. دوباره تلاش کنید.
              </AlertDescription>
            </Alert>
          )}

          {mutation.isSuccess && !isDirty && (
            <Alert className="border-emerald-200 text-emerald-700 dark:border-emerald-900 dark:text-emerald-400">
              <CheckCircle2 className="size-4" />

              <AlertDescription className="  text-100  ">
                تنظیمات با موفقیت ذخیره شد.
              </AlertDescription>
            </Alert>
          )}
        </aside>
      </div>

      {/* عملیات فرم */}
      <div className="flex flex-wrap items-center justify-end gap-2 border-t pt-4">
        <Button
          type="button"
          variant="outline"
          disabled={mutation.isPending}
          onClick={onCancel}
        >
          انصراف
        </Button>

        <Button
          type="button"
          className="gap-2"
          disabled={!canSave}
          onClick={handleSave}
        >
          {mutation.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Check className="size-4" />
          )}

          {mutation.isPending ? "در حال ذخیره..." : "ذخیره تنظیمات"}
        </Button>
      </div>
    </div>
  );
}
