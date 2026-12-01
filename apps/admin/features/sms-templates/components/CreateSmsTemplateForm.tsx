"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import {
  Badge,
  Button,
  Separator,
  FormField,
  TextareaFiled,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@repo/ui";
import { SmsTemplateFormValues, smsTemplateSchema } from "@repo/schema";

import {
  AlignLeft,
  FileText,
  MessageSquareText,
  Plus,
  Send,
} from "lucide-react";
import { useCreateSmsTemplate } from "../hooks/use-create-sms-template";
import { useSmsTemplateVariables } from "../hooks/use-sms-template-variables";
import { SmsTemplatePreview } from "./SmsTemplatePreview";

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

export function CreateSmsTemplateForm() {
  const [open, setOpen] = useState(false);

  const createTemplate = useCreateSmsTemplate();

  const { availableVariables, isLoadingVariables, isVariablesError } =
    useSmsTemplateVariables();

  const {
    control,
    handleSubmit,
    setValue,
    reset,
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

  const variables = useMemo(() => extractVariables(content ?? ""), [content]);

  const previewContent = useMemo(
    () => renderPreview(content ?? "", sampleVariables),
    [content, sampleVariables],
  );

  const handleCreate = async (data: SmsTemplateFormValues) => {
    await createTemplate.mutateAsync({
      name: data.name,
      description: data.description,
      content: data.content,
    });

    reset();
    setOpen(false);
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
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="h-10 gap-2">
          <Plus className="size-4" />
          ساخت قالب جدید
        </Button>
      </DialogTrigger>

      <DialogContent
        dir="rtl"
        className="
          w-[calc(100%-2rem)]
          max-w-5xl!
          max-h-[90vh]
          overflow-y-auto
          gap-5
        "
      >
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <MessageSquareText className="size-5" />
            </div>

            <div className="space-y-1">
              <DialogTitle className="text-lg">ساخت قالب پیامکی</DialogTitle>

              <DialogDescription>
                اطلاعات قالب و متن پیامک را وارد کنید و پیش‌نمایش آن را مشاهده
                کنید.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(handleCreate)}
          dir="rtl"
          className="space-y-5"
        >
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,3fr)_1fr]">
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
                    <h3 className="text-sm font-semibold">
                      متغیرهای قابل استفاده
                    </h3>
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
                        { key: "user", label: "اطلاعات کاربر" },
                        { key: "contract", label: "اطلاعات قرارداد" },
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
                                onClick={() =>
                                  handleInsertVariable(variable.key)
                                }
                                title={`درج ${variable.label}`}
                              >
                                <span className="text-xs">
                                  {variable.label}
                                </span>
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
            <SmsTemplatePreview
              name={name}
              content={content ?? ""}
              variables={variables}
              previewContent={previewContent}
            />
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
      </DialogContent>
    </Dialog>
  );
}
