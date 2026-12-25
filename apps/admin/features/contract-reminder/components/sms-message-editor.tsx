"use client";

import {
  Button,
  Label,
  Textarea,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui";

import type {
  SmsMessageConfig,
  SmsTemplate,
  ContractRecipientDraft,
} from "../types/contract.types";

interface Props {
  value: SmsMessageConfig;
  onChange: (value: SmsMessageConfig) => void;

  templates: SmsTemplate[];
  templatesLoading?: boolean;

  previewRecipient?: ContractRecipientDraft;
  previewRecipientName?: string;
}

export function SmsMessageEditor({
  value,
  onChange,
  templates,
  templatesLoading = false,
}: Props) {
  const update = (changes: Partial<SmsMessageConfig>) => {
    onChange({
      ...value,
      ...changes,
    });
  };

  return (
    <div dir="rtl" className="space-y-4">
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
        <Button
          type="button"
          variant={value.mode === "template" ? "secondary" : "ghost"}
          aria-pressed={value.mode === "template"}
          onClick={() => update({ mode: "template" })}
        >
          قالب آماده
        </Button>

        <Button
          type="button"
          variant={value.mode === "custom" ? "secondary" : "ghost"}
          aria-pressed={value.mode === "custom"}
          onClick={() => update({ mode: "custom" })}
        >
          متن اختصاصی
        </Button>
      </div>

      {value.mode === "template" ? (
        <div className="space-y-2">
          <Label>قالب پیامک</Label>

          <Select
            dir="rtl"
            value={value.templateId ?? ""}
            onValueChange={(templateId) => update({ templateId })}
            disabled={templatesLoading || templates.length === 0}
          >
            <SelectTrigger className="w-full">
              <SelectValue
                placeholder={
                  templatesLoading
                    ? "در حال دریافت قالب‌ها..."
                    : "یک قالب انتخاب کنید"
                }
              />
            </SelectTrigger>

            <SelectContent
              position="popper"
              sideOffset={4}
              className="z-[200] max-h-72"
            >
              {templates.map((template) => (
                <SelectItem key={template._id} value={template._id}>
                  {template.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {!templatesLoading && templates.length === 0 && (
            <p className="  text-100   text-muted-foreground">
              قالب پیامکی موجود نیست.
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <Label htmlFor="custom-sms-message">متن پیامک</Label>

          <Textarea
            id="custom-sms-message"
            rows={4}
            value={value.customMessage}
            placeholder="متن پیامک را وارد کنید..."
            className="resize-y"
            onChange={(event) => update({ customMessage: event.target.value })}
          />
        </div>
      )}
    </div>
  );
}
