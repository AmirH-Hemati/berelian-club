"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";

import {
  Badge,
  Button,
  Separator,
  FormField,
  TextareaFiled,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@repo/ui";

import { SmsTemplateFormValues, smsTemplateSchema } from "@repo/schema";

import { AlignLeft, FileText, MessageSquareText, Send } from "lucide-react";

import { useCreateSmsTemplate } from "../hooks/use-create-sms-template";
import { useUpdateSmsTemplate } from "../hooks/useUpdateSmsTemplate";
import { useSmsTemplateVariables } from "../hooks/use-sms-template-variables";
import { SmsTemplatePreview } from "./SmsTemplatePreview";

// --------------------------------------------------
// Types
// --------------------------------------------------

export type SmsTemplateData = {
  _id: string;
  name: string;
  description?: string;
  content: string;
};

type SmsTemplateFormProps = {
  template?: SmsTemplateData;
  onCloseDialog?: () => void;
};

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

export function SmsTemplateForm({
  template,
  onCloseDialog,
}: SmsTemplateFormProps) {
  const isEditSession = Boolean(template?._id);

  const createTemplate = useCreateSmsTemplate();
  const updateTemplate = useUpdateSmsTemplate();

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
      name: template?.name ?? "",
      description: template?.description ?? "",
      content: template?.content ?? "",
    },
  });

  // Sync form values when the selected template changes
  useEffect(() => {
    reset({
      name: template?.name ?? "",
      description: template?.description ?? "",
      content: template?.content ?? "",
    });
  }, [
    template?._id,
    template?.name,
    template?.description,
    template?.content,
    reset,
  ]);

  const [name, description, content] = useWatch({
    control,
    name: ["name", "description", "content"],
  });

  const sampleVariables = useMemo(
    () =>
      Object.fromEntries(
        (availableVariables ?? []).map((variable: any) => [
          variable.key,
          variable.sample,
        ]),
      ),
    [availableVariables],
  );

  const variables = useMemo(() => extractVariables(content ?? ""), [content]);

  const previewContent = useMemo(
    () => renderPreview(content ?? "", sampleVariables),
    [content, sampleVariables],
  );

  // --------------------------------------------------
  // Submit
  // --------------------------------------------------

  const handleSave = async (data: SmsTemplateFormValues) => {
    const payload = {
      name: data.name,
      description: data.description,
      content: data.content,
    };

    if (isEditSession && template?._id) {
      await updateTemplate.updateTemplate({
        id: template._id,
        data: payload,
      });
    } else {
      await createTemplate.mutateAsync(payload);
      reset();
    }

    onCloseDialog?.();
  };

  // --------------------------------------------------
  // Insert Variable
  // --------------------------------------------------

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

  const isSubmitting = createTemplate.isPending || updateTemplate.isUpdating;

  return (
    <div dir="rtl" className="space-y-5">
      {/* Header */}
      <DialogHeader>
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <MessageSquareText className="size-5" />
          </div>

          <div className="space-y-1">
            <DialogTitle className="text-lg">
              {isEditSession ? "ویرایش قالب پیامکی" : "ساخت قالب پیامکی"}
            </DialogTitle>

            <DialogDescription>
              {isEditSession
                ? "اطلاعات قالب و متن پیامک را ویرایش کنید."
                : "اطلاعات قالب و متن پیامک را وارد کنید و پیش‌نمایش آن را مشاهده کنید."}
            </DialogDescription>
          </div>
        </div>
      </DialogHeader>

      <form onSubmit={handleSubmit(handleSave)} className="space-y-5">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,3fr)_1fr]">
          {/* Form Fields */}
          <div className="min-w-0 space-y-5">
            <div className="space-y-1">
              <h3 className="  text-200   font-semibold">اطلاعات قالب</h3>
              <p className="  text-100   text-muted-foreground">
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
                <span className="  text-100   text-muted-foreground tabular-nums">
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
                <span className="  text-100   text-muted-foreground tabular-nums">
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
                  <h3 className="  text-200   font-semibold">
                    متغیرهای قابل استفاده
                  </h3>

                  <p className="  text-100   text-muted-foreground">
                    برای درج متغیر در متن پیامک، روی آن کلیک کنید.
                  </p>
                </div>

                <Badge variant="outline">
                  {availableVariables?.length ?? 0}
                </Badge>
              </div>

              {isLoadingVariables ? (
                <p className="  text-100   text-muted-foreground">
                  در حال دریافت متغیرها...
                </p>
              ) : isVariablesError ? (
                <p className="  text-100   text-destructive">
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
                    const groupVariables =
                      availableVariables?.filter(
                        (variable: any) => variable.group === group.key,
                      ) ?? [];

                    if (groupVariables.length === 0) return null;

                    return (
                      <div key={group.key} className="space-y-2">
                        <p className="  text-100   font-medium text-muted-foreground">
                          {group.label}
                        </p>

                        <div className="flex flex-wrap gap-2">
                          {groupVariables.map((variable: any) => (
                            <Button
                              key={variable.key}
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-auto gap-2 py-1.5"
                              onClick={() => handleInsertVariable(variable.key)}
                              title={`درج ${variable.label}`}
                            >
                              <span className="  text-100  ">
                                {variable.label}
                              </span>

                              <code dir="ltr" className="  text-100  ">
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

            {/* Detected Variables */}
            <div className="space-y-3 rounded-xl border bg-muted/20 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlignLeft className="size-4 text-muted-foreground" />

                  <span className="  text-200   font-medium">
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
                <p className="  text-100   text-muted-foreground">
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
          <p className="  text-100   text-muted-foreground">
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
                {isEditSession ? "در حال ذخیره..." : "در حال ثبت..."}
              </>
            ) : (
              <>
                <Send className="size-4" />
                {isEditSession ? "ذخیره تغییرات" : "ثبت قالب"}
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
