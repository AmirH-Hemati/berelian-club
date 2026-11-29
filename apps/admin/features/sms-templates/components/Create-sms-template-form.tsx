"use client";

import { useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Separator,
} from "@repo/ui";

import { FormField, TextareaFiled } from "@repo/ui";

import {
  AlignLeft,
  Eye,
  FileText,
  MessageSquareText,
  Send,
  Smartphone,
  AlertCircle,
} from "lucide-react";
import { useCreateSmsTemplate } from "../hooks/use-create-sms-template";
import { useSmsTemplateVariables } from "../hooks/use-sms-template-variables";

// --------------------------------------------------
// Validation
// --------------------------------------------------

const smsTemplateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "نام قالب را وارد کنید")
    .max(100, "نام قالب نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد"),

  description: z
    .string()
    .trim()
    .max(500, "توضیحات نمی‌تواند بیشتر از ۵۰۰ کاراکتر باشد"),

  content: z
    .string()
    .trim()
    .min(1, "متن پیامک را وارد کنید")
    .max(2000, "متن پیامک نمی‌تواند بیشتر از ۲۰۰۰ کاراکتر باشد"),
});

type SmsTemplateFormValues = z.infer<typeof smsTemplateSchema>;

// --------------------------------------------------
// Helpers
// --------------------------------------------------

function extractVariables(content: string): string[] {
  const matches = content.matchAll(/{{\s*([a-zA-Z][a-zA-Z0-9_]*)\s*}}/g);

  return [...new Set([...matches].map((match) => match[1]))];
}

function renderPreview(
  content: string,
  sampleVariables: Record<string, string>,
): string {
  return content.replace(
    /{{\s*([a-zA-Z][a-zA-Z0-9_]*)\s*}}/g,
    (_, variable: string) => sampleVariables[variable] ?? `[${variable}]`,
  );
}

// --------------------------------------------------
// Component
// --------------------------------------------------

export function CreateSmsTemplateForm() {
  const createTemplate = useCreateSmsTemplate();

  const { availableVariables, isLoadingVariables, isVariablesError } =
    useSmsTemplateVariables();

  const {
    control,
    handleSubmit,
    setValue,
    formState: { isValid },
  } = useForm<SmsTemplateFormValues>({
    resolver: zodResolver(smsTemplateSchema),
    mode: "onChange",
    defaultValues: {
      name: "",
      description: "",
      content: "",
    },
  });

  // Watch form values
  const [name, description, content] = useWatch({
    control,
    name: ["name", "description", "content"],
  });

  const sampleVariables = useMemo(
    () =>
      Object.fromEntries(
        availableVariables?.map((variable) => [variable.key, variable.sample]),
      ),
    [availableVariables],
  );

  // Derived values
  const variables = useMemo(() => extractVariables(content ?? ""), [content]);

  const previewContent = useMemo(
    () => renderPreview(content ?? "", sampleVariables),
    [content, sampleVariables],
  );
  // Submit
  const handleCreate = async (data: SmsTemplateFormValues) => {
    await createTemplate.mutateAsync({
      name: data.name,
      description: data.description,
      content: data.content,
    });
  };

  const handleInsertVariable = (key: string) => {
    const currentContent = content ?? "";

    const separator =
      currentContent.length > 0 &&
      !currentContent.endsWith(" ") &&
      !currentContent.endsWith("\n")
        ? " "
        : "";

    const nextContent = `${currentContent}${separator}{{${key}}}`;

    setValue("content", nextContent, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const isSubmitting = createTemplate.isPending;
  return (
    <form onSubmit={handleSubmit(handleCreate)} dir="rtl" className="space-y-5">
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* Form fields */}
        <div className="min-w-0 space-y-5">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold">اطلاعات قالب</h3>

            <p className="text-xs text-muted-foreground">
              نام، توضیحات و محتوای پیامک را مشخص کنید.
            </p>
          </div>

          {/* Name */}
          <div className="space-y-2">
            <FormField
              control={control}
              name="name"
              label="نام قالب"
              placeholder="مثلاً یادآوری پایان قرارداد"
              icon={FileText}
            />

            <div className="flex justify-end">
              <span className="text-xs text-muted-foreground tabular-nums">
                {(name ?? "").length}/100
              </span>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <TextareaFiled
              control={control}
              name="description"
              label="توضیحات"
              placeholder="توضیح کوتاهی درباره کاربرد این قالب..."
            />

            <div className="flex justify-end">
              <span className="text-xs text-muted-foreground tabular-nums">
                {(description ?? "").length}/500
              </span>
            </div>
          </div>

          <Separator />

          {/* Content */}

          <TextareaFiled
            control={control}
            name="content"
            label="متن پیامک"
            placeholder={`سلام {{firstName}} عزیز،
قرارداد شما در تاریخ {{contractEndDate}} به پایان می‌رسد.
با تشکر`}
          />

          {/* Available Variables */}
          <div className="space-y-3 rounded-xl border p-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h3 className="text-sm font-semibold">متغیرهای قابل استفاده</h3>

                <p className="text-xs text-muted-foreground">
                  برای درج متغیر در متن پیامک، روی آن کلیک کنید.
                </p>
              </div>

              <Badge variant="outline">{availableVariables?.length}</Badge>
            </div>

            {isLoadingVariables ? (
              <p className="text-xs text-muted-foreground">
                در حال دریافت متغیرها...
              </p>
            ) : isVariablesError ? (
              <p className="text-xs text-destructive">
                دریافت متغیرها با خطا مواجه شد.
              </p>
            ) : (
              <div className="space-y-4">
                {(
                  [
                    {
                      key: "user",
                      label: "اطلاعات کاربر",
                    },
                    {
                      key: "contract",
                      label: "اطلاعات قرارداد",
                    },
                  ] as const
                ).map((group) => {
                  const groupVariables = availableVariables?.filter(
                    (variable) => variable.group === group.key,
                  );

                  if (groupVariables.length === 0) return null;

                  return (
                    <div key={group.key} className="space-y-2">
                      <p className="text-xs font-medium text-muted-foreground">
                        {group.label}
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {groupVariables.map((variable) => (
                          <Button
                            key={variable.key}
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-auto gap-2 py-1.5"
                            onClick={() => handleInsertVariable(variable.key)}
                            title={`درج ${variable.label}`}
                          >
                            <span className="text-xs">{variable.label}</span>

                            <code dir="ltr" className="text-xs">
                              {`{{${variable.key}}}`}
                            </code>
                          </Button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Variables */}
          <div className="space-y-3 rounded-xl border bg-muted/20 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlignLeft className="size-4 text-muted-foreground" />

                <span className="text-sm font-medium">
                  متغیرهای شناسایی‌شده
                </span>
              </div>

              <Badge variant="outline">{variables.length}</Badge>
            </div>

            {variables.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {variables.map((variable) => (
                  <Badge
                    key={variable}
                    variant="secondary"
                    className="font-mono"
                    dir="ltr"
                  >
                    {`{{${variable}}}`}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                هنوز متغیری در متن پیامک استفاده نشده است.
              </p>
            )}
          </div>
        </div>

        {/* Preview */}
        <div className="space-y-4 lg:sticky lg:top-0">
          <Card className="overflow-hidden">
            <CardHeader className="border-b bg-muted/20 p-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <Eye className="size-4 text-primary" />
                    پیش‌نمایش پیامک
                  </CardTitle>

                  <CardDescription className="text-xs">
                    نمایش تقریبی پیام برای گیرنده
                  </CardDescription>
                </div>

                <Smartphone className="size-5 text-muted-foreground" />
              </div>
            </CardHeader>

            <CardContent className="p-4">
              <div className="mx-auto max-w-[280px] rounded-[28px] border-[5px] border-muted bg-background p-3 shadow-sm">
                <div className="mb-4 flex justify-center">
                  <div className="h-1.5 w-14 rounded-full bg-muted-foreground/30" />
                </div>

                <div className="mb-4 space-y-1 text-center">
                  <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <MessageSquareText className="size-5" />
                  </div>

                  <p className="text-sm font-semibold">پیامک</p>

                  <p className="text-xs text-muted-foreground">
                    پیش‌نمایش قالب
                  </p>
                </div>

                <div className="min-h-[220px] rounded-2xl bg-muted/40 p-3">
                  {previewContent.trim() ? (
                    <div className="max-w-[95%] rounded-2xl rounded-tr-sm bg-primary/10 px-3 py-3 text-sm leading-7">
                      <p className="whitespace-pre-wrap break-words">
                        {previewContent}
                      </p>

                      <p className="mt-2 text-left text-[10px] text-muted-foreground">
                        اکنون
                      </p>
                    </div>
                  ) : (
                    <div className="flex min-h-[190px] flex-col items-center justify-center gap-3 text-center">
                      <MessageSquareText className="size-6 text-muted-foreground" />

                      <p className="text-xs leading-6 text-muted-foreground">
                        با وارد کردن متن پیامک، پیش‌نمایش آن اینجا نمایش داده
                        می‌شود.
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-3 flex justify-center">
                  <div className="h-1 w-20 rounded-full bg-muted-foreground/20" />
                </div>
              </div>

              {/* Preview details */}
              <div className="mt-4 space-y-3 rounded-xl border p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground">
                    نام قالب
                  </span>

                  <span className="max-w-[65%] truncate text-sm font-medium">
                    {name?.trim() || "بدون نام"}
                  </span>
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    تعداد کاراکتر
                  </span>

                  <span className="text-sm font-medium tabular-nums">
                    {(content ?? "").length}
                  </span>
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    تعداد متغیرها
                  </span>

                  <span className="text-sm font-medium tabular-nums">
                    {variables.length}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-2 rounded-xl border border-dashed p-3">
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

            <p className="text-xs leading-6 text-muted-foreground">
              مقادیر متغیرها در پیش‌نمایش نمونه هستند و هنگام ارسال، اطلاعات
              واقعی کاربر جایگزین آن‌ها می‌شود.
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex flex-col-reverse gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          قبل از ثبت، متن و پیش‌نمایش پیامک را بررسی کنید.
        </p>

        <Button
          type="submit"
          disabled={!isValid || isSubmitting}
          className="h-10 min-w-36 gap-2"
        >
          {isSubmitting ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              در حال ثبت...
            </>
          ) : (
            <>
              <Send className="size-4" />
              ثبت قالب
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
