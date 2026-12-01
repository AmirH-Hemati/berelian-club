import { FileText, CheckCircle2, MessageSquareText, Ban } from "lucide-react";

import {
  Badge,
  FormItem,
  FormLabel,
  FormMessage,
  RadioGroup,
  RadioGroupItem,
  cn
} from "@repo/ui";
import { ShadcnFormField } from "@repo/ui"; 
import { SmsTemplate } from "@/features/reminders/services/reminder-template-settings.service";


/* -------------------------------------------------------------------------- */
/*                                  Skeleton                                  */
/* -------------------------------------------------------------------------- */

function TemplatesSkeleton() {
  return (
    <div className="space-y-2.5">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex gap-3 rounded-xl border border-border p-4">
          <div className="mt-1 h-4 w-4 shrink-0 animate-pulse rounded-full bg-muted" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="h-3.5 w-32 animate-pulse rounded bg-muted" />
              <div className="h-5 w-16 animate-pulse rounded-md bg-muted" />
            </div>
            <div className="space-y-1.5">
              <div className="h-2.5 w-full animate-pulse rounded bg-muted" />
              <div className="h-2.5 w-3/4 animate-pulse rounded bg-muted" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               Empty state                                  */
/* -------------------------------------------------------------------------- */

function TemplatesEmpty() {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-muted/20 px-6 py-10 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
        <FileText className="size-6 text-muted-foreground" />
      </div>
      <p className="mt-1 text-sm font-semibold text-foreground">
        هنوز قالب پیامکی ثبت نشده است
      </p>
      <p className="max-w-xs text-xs leading-5 text-muted-foreground">
        برای استفاده از این بخش، ابتدا از مدیریت پیامک یک قالب ایجاد کنید.
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                             Template row item                              */
/* -------------------------------------------------------------------------- */

type TemplateRowProps = {
  template: SmsTemplate;
  isSelected: boolean;
  value: string;
  onChange: (value: string) => void;
};

function TemplateRow({
  template,
  isSelected,
  value,
  onChange,
}: TemplateRowProps) {
  const isActive = template.isActive !== false;
  const variableCount = template.variables?.length ?? 0;

  return (
    <label
      htmlFor={`template-${template._id}`}
      className={cn(
        "group relative flex cursor-pointer items-start gap-3 rounded-xl border bg-card p-4 transition-all",
        isSelected
          ? "border-primary bg-primary/5 shadow-sm"
          : "border-border hover:border-primary/40 hover:bg-accent/40",
        !isActive && "cursor-not-allowed opacity-60",
      )}
    >
      {/* نوار انتخاب‌شده */}
      {isSelected && (
        <span className="absolute inset-y-3 right-0 w-1 rounded-full bg-primary" />
      )}

      <RadioGroupItem
        id={`template-${template._id}`}
        value={template._id}
        disabled={!isActive}
        className="mt-1"
        onClick={() => !isActive && onChange(value)}
      />

      <div className="min-w-0 flex-1 space-y-2">
        {/* Header row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate text-sm font-semibold text-foreground">
              {template.name}
            </span>

            {!isActive && (
              <Badge
                variant="outline"
                className="gap-1 border-border bg-muted px-1.5 py-0 text-[10px] text-muted-foreground"
              >
                <Ban className="size-2.5" />
                غیرفعال
              </Badge>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {variableCount > 0 && (
              <Badge
                variant="secondary"
                className="gap-1 px-1.5 py-0 text-[10px] font-medium"
              >
                {variableCount} متغیر
              </Badge>
            )}

            {isSelected && <CheckCircle2 className="size-4 text-primary" />}
          </div>
        </div>

        {/* Content preview */}
        <p className="line-clamp-2 whitespace-pre-wrap break-words text-xs leading-6 text-muted-foreground">
          {template.content}
        </p>
      </div>
    </label>
  );
}

/* -------------------------------------------------------------------------- */
/*                            SmsTemplatePicker                               */
/* -------------------------------------------------------------------------- */

type SmsTemplatePickerProps = {
  control: any; // FormControl از react-hook-form — type دقیق بذار اگه داری
  name?: string;
  label?: string;
  templates?: SmsTemplate[];
  isLoading?: boolean;
};

export function SmsTemplatePicker({
  control,
  name = "templateId",
  label = "انتخاب قالب پیامک",
  templates = [],
  isLoading = false,
}: SmsTemplatePickerProps) {
  const count = templates.length;

  return (
    <ShadcnFormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FormLabel className="text-sm font-semibold">{label}</FormLabel>

              {!isLoading && count > 0 && (
                <Badge
                  variant="outline"
                  className="gap-1 px-1.5 py-0 text-[10px] font-medium text-muted-foreground"
                >
                  <FileText className="size-2.5" />
                  {count} قالب
                </Badge>
              )}
            </div>
          </div>

          {isLoading ? (
            <TemplatesSkeleton />
          ) : count === 0 ? (
            <TemplatesEmpty />
          ) : (
            <RadioGroup
              value={field.value}
              onValueChange={field.onChange}
              className="grid gap-2.5"
            >
              {templates.map((template) => (
                <TemplateRow
                  key={template._id}
                  template={template}
                  isSelected={field.value === template._id}
                  value={field.value}
                  onChange={field.onChange}
                />
              ))}
            </RadioGroup>
          )}

          <FormMessage />
        </FormItem>
      )}
    />
  );
}
