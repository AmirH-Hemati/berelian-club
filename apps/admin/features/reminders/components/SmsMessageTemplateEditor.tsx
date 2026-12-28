"use client";

import { useId } from "react";

import {
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui";

import type { SmsTemplate } from "../types/reminder.types";

interface Props {
  value: string | null;

  onChange: (templateId: string | null) => void;

  templates: SmsTemplate[];

  templatesLoading?: boolean;

  disabled?: boolean;
}

export function SmsMessageEditor({
  value,
  onChange,
  templates,
  templatesLoading = false,
  disabled = false,
}: Props) {
  const selectId = useId();

  const activeTemplates = templates.filter((template) => template.isActive);

  const selectedTemplate = activeTemplates.find(
    (template) => template._id === value,
  );

  return (
    <div dir="rtl" className="space-y-3">
      <div className="space-y-2">
        <Label htmlFor={selectId}>قالب پیامک</Label>

        <Select
          dir="rtl"
          value={value ?? ""}
          onValueChange={onChange}
          disabled={
            disabled || templatesLoading || activeTemplates.length === 0
          }
        >
          <SelectTrigger id={selectId} className="w-full">
            <SelectValue
              placeholder={
                templatesLoading
                  ? "در حال دریافت قالب‌ها..."
                  : "یک قالب پیامک انتخاب کنید"
              }
            />
          </SelectTrigger>

          <SelectContent
            position="popper"
            sideOffset={4}
            className="z-[200] max-h-72"
          >
            {activeTemplates.map((template) => (
              <SelectItem key={template._id} value={template._id}>
                {template.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {!templatesLoading && activeTemplates.length === 0 && (
          <p className="text-100 text-muted-foreground">
            قالب پیامکی فعالی موجود نیست.
          </p>
        )}
      </div>

      {/* پیش‌نمایش قالب انتخاب‌شده */}
      {selectedTemplate && (
        <div className="space-y-2 rounded-lg border bg-muted/30 p-3">
          <p className="text-100 font-medium text-muted-foreground">
            پیش‌نمایش پیامک
          </p>

          <p className="whitespace-pre-wrap break-words text-200 leading-7">
            {selectedTemplate.content}
          </p>
        </div>
      )}
    </div>
  );
}
