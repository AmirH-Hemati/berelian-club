"use client";

import { useState } from "react";

import {
  Check,
  Loader2,
  AlertCircle,
  RefreshCw,
  MessageSquareText,
} from "lucide-react";

import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardContent,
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
};

function getTemplateId(template: SmsTemplate | string | null | undefined) {
  if (!template) return null;

  return typeof template === "string" ? template : template._id;
}

export default function ReminderTemplateSetting({
  reminder,
  setting,
  onSaved,
}: Props) {
  const savedTemplateId = getTemplateId(setting?.smsTemplate);

  const [selectedId, setSelectedId] = useState<string | null>(savedTemplateId);

  const [isActive, setIsActive] = useState(setting?.isActive ?? true);

  const { templates, isLoading, isError, refetch } = useSmsTemplates();

  const mutation = useUpdateReminderSetting();

  const selectedTemplate: SmsTemplate | undefined = templates?.find(
    (template: SmsTemplate) => template._id === selectedId,
  );

  const isDirty =
    selectedId !== savedTemplateId || isActive !== (setting?.isActive ?? true);

  const handleSave = () => {
    if (!selectedId || !selectedTemplate?.isActive) {
      return;
    }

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

  if (isLoading) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-2   text-200   text-muted-foreground">
        <Loader2 className="size-5 animate-spin" />
        در حال دریافت قالب‌ها...
      </div>
    );
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="size-4" />

        <AlertDescription className="space-y-3">
          <p>دریافت قالب‌های پیامک با خطا مواجه شد.</p>

          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="ml-2 size-4" />
            تلاش مجدد
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div dir="rtl" className="space-y-5">
      {/* Active state */}
      <div className="flex items-center justify-between gap-4 rounded-xl border bg-muted/30 p-4">
        <div className="space-y-1">
          <p className="  text-200   font-semibold">ارسال خودکار پیامک</p>

          <p className="  text-100   text-muted-foreground">
            با غیرفعال کردن، پیامک این رویداد ارسال نمی‌شود.
          </p>
        </div>

        <Switch
          checked={isActive}
          onCheckedChange={setIsActive}
          disabled={mutation.isPending}
          aria-label="فعال بودن ارسال خودکار"
        />
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_360px]">
        {/* Template list */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-base">انتخاب قالب پیامک</CardTitle>

              <Badge variant="secondary">{templates.length} قالب</Badge>
            </div>
          </CardHeader>

          <CardContent className="max-h-[420px] space-y-2 overflow-y-auto">
            {templates.length === 0 && (
              <div className="flex flex-col items-center gap-3 py-10 text-center">
                <MessageSquareText className="size-9 text-muted-foreground" />

                <p className="  text-200   text-muted-foreground">
                  ابتدا یک قالب پیامکی ایجاد کنید.
                </p>
              </div>
            )}

            {templates.map((template: SmsTemplate) => {
              const picked = selectedId === template._id;

              return (
                <button
                  key={template._id}
                  type="button"
                  disabled={!template.isActive || mutation.isPending}
                  onClick={() => {
                    setSelectedId(template._id);
                    mutation.reset();
                  }}
                  aria-pressed={picked}
                  className={cn(
                    "flex w-full items-start gap-3 rounded-xl border p-3 text-right transition-colors",
                    picked
                      ? "border-primary bg-primary/5"
                      : "hover:border-primary/40 hover:bg-muted/40",
                    !template.isActive && "cursor-not-allowed opacity-50",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border",
                      picked &&
                        "border-primary bg-primary text-primary-foreground",
                    )}
                  >
                    {picked && <Check className="size-3" />}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="  text-200   font-semibold">
                        {template.name}
                      </span>

                      {!template.isActive && (
                        <Badge variant="secondary">غیرفعال</Badge>
                      )}

                      {savedTemplateId === template._id && (
                        <Badge variant="outline">قالب فعلی</Badge>
                      )}
                    </div>

                    <p className="mt-1 line-clamp-2 whitespace-pre-wrap   text-100   leading-6 text-muted-foreground">
                      {template.content}
                    </p>
                  </div>
                </button>
              );
            })}
          </CardContent>
        </Card>

        {/* Preview and actions */}
        <aside className="space-y-3">
          <SmsTemplatePreview
            content={selectedTemplate?.content ?? ""}
            name={selectedTemplate?.name}
          />

          {isDirty && (
            <Alert>
              <AlertCircle className="size-4" />
              <AlertDescription>تغییرات هنوز ذخیره نشده‌اند.</AlertDescription>
            </Alert>
          )}

          {mutation.isError && (
            <Alert variant="destructive">
              <AlertCircle className="size-4" />
              <AlertDescription>
                ذخیره تنظیمات با خطا مواجه شد.
              </AlertDescription>
            </Alert>
          )}

          <Button
            type="button"
            className="w-full gap-2"
            size="lg"
            disabled={
              !selectedId ||
              !selectedTemplate?.isActive ||
              !isDirty ||
              mutation.isPending
            }
            onClick={handleSave}
          >
            {mutation.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Check className="size-4" />
            )}

            {mutation.isPending ? "در حال ذخیره..." : "ذخیره تنظیمات"}
          </Button>
        </aside>
      </div>
    </div>
  );
}
