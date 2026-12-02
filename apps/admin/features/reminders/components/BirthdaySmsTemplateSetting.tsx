"use client";
import { useMemo, useState } from "react";
import {
  Check,
  Cake,
  Loader2,
  MessageSquareText,
  RefreshCw,
  AlertCircle,
  CircleCheck,
  Eye,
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
  Separator,
  cn,
} from "@repo/ui";

import {
  useBirthdayTemplateSetting,
  useUpdateBirthdayTemplate,
} from "../hooks/use-birthday-template-setting";
import { SmsTemplate } from "../services/reminder-template-settings.service";
import { useSmsTemplates } from "@/features/sms-templates/hooks/useSmsTemplates";
import { SmsTemplatePreview } from "@/features/sms-templates/components/SmsTemplatePreview";

/* -------------------------------------------------------------------------- */
/*                                   utils                                    */
/* -------------------------------------------------------------------------- */

function getTemplateId(
  template: SmsTemplate | string | null | undefined,
): string | null {
  if (!template) return null;
  if (typeof template === "string") return template;
  return template._id;
}

/* -------------------------------------------------------------------------- */
/*                              Template Row Card                             */
/* -------------------------------------------------------------------------- */

type TemplateCardProps = {
  template: SmsTemplate;
  isPicked: boolean;
  isCurrentlySaved: boolean;
  onPick: () => void;
};

function TemplateCard({
  template,
  isPicked,
  isCurrentlySaved,
  onPick,
}: TemplateCardProps) {
  return (
    <button
      type="button"
      disabled={!template.isActive}
      onClick={onPick}
      className={cn(
        "group relative flex w-full items-start gap-3 rounded-xl border bg-card p-4 text-right transition-all",
        isPicked
          ? "border-primary bg-primary/5 shadow-sm"
          : "border-border hover:border-primary/40 hover:bg-accent/40",
        !template.isActive && "cursor-not-allowed opacity-50",
      )}
    >
      {isPicked && (
        <span className="absolute inset-y-3 right-0 w-1 rounded-full bg-primary" />
      )}

      <span
        className={cn(
          "mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition",
          isPicked
            ? "border-primary"
            : "border-muted-foreground/40 group-hover:border-primary/60",
        )}
      >
        {isPicked && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <h3 className="truncate text-sm font-semibold text-foreground">
            {template.name}
          </h3>

          <div className="flex shrink-0 items-center gap-1.5">
            {isCurrentlySaved && !isPicked && (
              <Badge
                variant="outline"
                className="gap-1 border-emerald-200 bg-emerald-50 px-1.5 py-0 text-[10px] font-medium text-emerald-700"
              >
                <Check className="h-3 w-3" />
                ذخیره‌شده
              </Badge>
            )}

            <Badge
              variant="outline"
              className={cn(
                "px-1.5 py-0 text-[10px] font-medium",
                template.isActive
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-border bg-muted text-muted-foreground",
              )}
            >
              {template.isActive ? "فعال" : "غیرفعال"}
            </Badge>
          </div>
        </div>

        <p className="mt-1.5 line-clamp-2 whitespace-pre-wrap break-words text-xs leading-6 text-muted-foreground">
          {template.content}
        </p>
      </div>
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   Header                                   */
/* -------------------------------------------------------------------------- */

function PageHeader({ saved }: { saved: boolean }) {
  return (
    <Card className="overflow-hidden border-primary/10 bg-gradient-to-l from-primary/5 to-fuchsia-500/5">
      <CardContent className="flex items-center justify-between gap-4 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Cake className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-foreground">
              پیامک تبریک تولد
            </h1>
            <p className="mt-0.5 text-xs text-muted-foreground">
              قالب ارسال خودکار در روز تولد کاربران
            </p>
          </div>
        </div>

        <div className="hidden items-center gap-2 rounded-xl border bg-background px-3 py-2 sm:flex">
          <span
            className={cn(
              "h-2 w-2 rounded-full",
              saved ? "bg-emerald-500" : "bg-amber-500",
            )}
          />
          <span className="text-xs font-medium text-foreground">
            {saved ? "قالب تنظیم شده" : "بدون قالب"}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  Main Page                                 */
/* -------------------------------------------------------------------------- */

export default function BirthdaySmsTemplateSetting() {
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
    null,
  );

  const settingQuery = useBirthdayTemplateSetting();
  const templatesQuery = useSmsTemplates();
  const updateMutation = useUpdateBirthdayTemplate();

  const setting = settingQuery.data;
  const templates = templatesQuery.data ?? [];

  const savedTemplateId = getTemplateId(setting?.smsTemplate);

  const savedTemplate = useMemo(
    () => templates.find((t) => t._id === savedTemplateId) ?? null,
    [templates, savedTemplateId],
  );

  const selectedTemplate = useMemo(
    () => templates.find((t) => t._id === selectedTemplateId) ?? null,
    [templates, selectedTemplateId],
  );

  const previewTemplate = selectedTemplate ?? savedTemplate ?? null;

  const isDirty =
    selectedTemplateId !== null && selectedTemplateId !== savedTemplateId;

  const handleSave = () => {
    if (!selectedTemplateId) return;
    updateMutation.mutate({ smsTemplateId: selectedTemplateId });
  };

  /* ------------------------------ Loading ------------------------------ */
  if (settingQuery.isLoading || templatesQuery.isLoading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
          در حال دریافت تنظیمات...
        </div>
      </div>
    );
  }

  /* ------------------------------- Error ------------------------------- */
  if (settingQuery.isError || templatesQuery.isError) {
    return (
      <Alert variant="destructive" className="text-right">
        <AlertCircle className="size-4" />
        <AlertDescription className="space-y-3">
          <div>
            <p className="font-semibold">دریافت تنظیمات با خطا مواجه شد</p>
            <p className="mt-1 text-sm opacity-90">
              لطفاً اتصال اینترنت یا دسترسی به سرویس را بررسی کنید.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              settingQuery.refetch();
              templatesQuery.refetch();
            }}
            className="gap-2 border-current bg-transparent text-current hover:bg-current/10"
          >
            <RefreshCw className="h-4 w-4" />
            تلاش مجدد
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  /* ------------------------------- Empty ------------------------------- */
  if (templates.length === 0) {
    return (
      <div dir="rtl" className="space-y-4">
        <PageHeader saved={!!savedTemplateId} />
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-14 text-center">
            <MessageSquareText className="h-10 w-10 text-muted-foreground/60" />
            <p className="mt-3 font-semibold text-foreground">
              هنوز قالب پیامکی‌ای وجود ندارد
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              ابتدا از بخش مدیریت پیامک، یک قالب ایجاد کنید.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  /* ------------------------------- Render ------------------------------ */
  return (
    <div dir="rtl" className="space-y-6">
      {/* <PageHeader saved={!!savedTemplateId} /> */}

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        {/* ستون لیست */}
        <Card>
          <CardHeader className="flex-row items-center justify-between gap-3 space-y-0 p-4 sm:p-6">
            <div>
              <CardTitle className="text-base font-bold">
                انتخاب قالب پیامک
              </CardTitle>
              <CardDescription className="mt-1 text-xs">
                قالب موردنظر را انتخاب و سپس ذخیره کنید.
              </CardDescription>
            </div>
            <Badge variant="secondary" className="px-2.5 py-1.5 text-xs">
              {templates.length} قالب
            </Badge>
          </CardHeader>

          <CardContent className="space-y-2.5 p-4 pt-0 sm:p-6 sm:pt-0">
            {templates.map((template) => {
              const isPicked = selectedTemplateId === template._id;
              const isCurrentlySaved = savedTemplateId === template._id;

              return (
                <TemplateCard
                  key={template._id}
                  template={template}
                  isPicked={isPicked}
                  isCurrentlySaved={isCurrentlySaved}
                  onPick={() => setSelectedTemplateId(template._id)}
                />
              );
            })}
          </CardContent>
        </Card>

        {/* ستون پیش‌نمایش */}
        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <SmsTemplatePreview
            content={previewTemplate?.content ?? ""}
            name={previewTemplate?.name}
          />

          {/* وضعیت‌ها */}
          <div className="space-y-2">
            {isDirty && (
              <Alert className="border-amber-200 bg-amber-50 py-2 text-amber-800">
                <AlertCircle className="size-3.5" />
                <AlertDescription className="text-[11px] leading-5">
                  تغییرات ذخیره نشده — فراموش نکنید ذخیره کنید.
                </AlertDescription>
              </Alert>
            )}

            {updateMutation.isError && (
              <Alert variant="destructive" className="py-2">
                <AlertCircle className="size-3.5" />
                <AlertDescription className="text-[11px] leading-5">
                  ذخیره تنظیمات با خطا مواجه شد. دوباره تلاش کنید.
                </AlertDescription>
              </Alert>
            )}

            {updateMutation.isSuccess && !isDirty && (
              <Alert className="border-emerald-200 bg-emerald-50 py-2 text-emerald-700">
                <CircleCheck className="size-3.5" />
                <AlertDescription className="text-[11px] leading-5">
                  قالب پیامک تولد با موفقیت ذخیره شد.
                </AlertDescription>
              </Alert>
            )}
          </div>

          {/* دکمه ذخیره */}
          <Button
            onClick={handleSave}
            disabled={
              !selectedTemplateId || !isDirty || updateMutation.isPending
            }
            className="w-full gap-2"
            size="lg"
          >
            {updateMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                در حال ذخیره...
              </>
            ) : (
              <>
                <Check className="h-4 w-4" />
                ذخیره تنظیمات
              </>
            )}
          </Button>
        </aside>
      </div>
    </div>
  );
}
