"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

import {
  Badge,
  Button,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Form,
  FormItem,
  FormLabel,
  FormMessage,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  ShadcnFormField,
} from "@repo/ui";

import { SmsTemplatePreview } from "@/features/sms-templates/components/SmsTemplatePreview";
import {
  BriefcaseBusiness,
  CheckCircle2,
  FileText,
  Headset,
  MessageSquareText,
  Send,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import { useCreateSmsCampaign } from "../hooks/useCreateSmsCampaign";
import {
  CreateSmsCampaignInput,
  createSmsCampaignSchema,
} from "@repo/schema";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  templates: any;
  isLoadingTemplates?: boolean;
};

const recipientOptions = [
  {
    value: "all",
    label: "همه کاربران",
    description: "تمام نقش‌های موجود در سیستم",
    icon: Users,
  },
  {
    value: "investor",
    label: "سرمایه‌گذاران",
    description: "ارسال برای تمام سرمایه‌گذاران",
    icon: UserRound,
  },
  {
    value: "admin",
    label: "ادمین‌ها",
    description: "ارسال برای مدیران سیستم",
    icon: ShieldCheck,
  },
  {
    value: "consultant",
    label: "مشاوران",
    description: "ارسال برای تمام مشاوران",
    icon: BriefcaseBusiness,
  },
  {
    value: "reception",
    label: "پذیرش",
    description: "ارسال برای کاربران پذیرش",
    icon: Headset,
  },
] as const;

export function CreateSmsCampaignDialog({
  open,
  onOpenChange,
  templates,
  isLoadingTemplates = false,
}: Props) {
  const createCampaignMutation = useCreateSmsCampaign();

  const form = useForm<CreateSmsCampaignInput>({
    resolver: zodResolver(createSmsCampaignSchema),
    defaultValues: {
      recipientRole: "all",
      templateId: "",
    },
  });

  const selectedTemplateId = form.watch("templateId");

  const selectedTemplate = templates?.find(
    (template) => template._id === selectedTemplateId,
  );

  useEffect(() => {
    if (!open) {
      form.reset({
        recipientRole: "all",
        templateId: "",
      });
    }
  }, [open, form]);

  const handleSubmit = async (values: CreateSmsCampaignInput) => {
    await createCampaignMutation.mutateAsync(values);
    form.reset({
      recipientRole: "all",
      templateId: "",
    });
    onOpenChange(false);
  };

  const isPending = createCampaignMutation.isPending;
  return (
    <DialogContent
      className="
              w-[calc(100%-2rem)]
              max-w-5xl!
              max-h-[90vh]
              overflow-y-auto
              gap-5
            "
    >
      <DialogHeader className="border-b px-6 py-5 text-right">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <MessageSquareText className="size-5" />
          </div>

          <div className="space-y-1">
            <DialogTitle className="text-lg">ارسال پیامک گروهی</DialogTitle>
            <DialogDescription>
              مخاطبان و تمپلت پیامک را انتخاب کنید تا کمپین ایجاد شود.
            </DialogDescription>
          </div>
        </div>
      </DialogHeader>

      <Form {...form}>
        <form
          id="create-sms-campaign-form"
          onSubmit={form.handleSubmit(handleSubmit)}
          className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,3fr)_1fr]"
        >
          {/* Recipients */}
          <div>
            <ShadcnFormField
              control={form.control}
              name="recipientRole"
              render={({ field }) => (
                <FormItem>
                  <div className="mb-3 flex items-center justify-between">
                    <FormLabel className="text-sm font-semibold">
                      مخاطبان پیامک
                    </FormLabel>

                    <Badge variant="secondary" className="gap-1">
                      <Users className="size-3" />
                      انتخاب گروه
                    </Badge>
                  </div>

                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="h-12 w-full">
                      <SelectValue placeholder="انتخاب مخاطبان" />
                    </SelectTrigger>

                    <SelectContent>
                      {recipientOptions.map((option) => {
                        const Icon = option.icon;

                        return (
                          <SelectItem key={option.value} value={option.value}>
                            <div className="flex items-center gap-2">
                              <Icon className="size-4 text-muted-foreground" />
                              <span>{option.label}</span>
                            </div>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>

                  <div className="rounded-lg bg-muted/50 px-3 py-2.5">
                    <p className="text-xs text-muted-foreground">
                      {
                        recipientOptions.find(
                          (option) => option.value === field.value,
                        )?.description
                      }
                    </p>
                  </div>

                  <FormMessage />
                </FormItem>
              )}
            />

            <Separator />

            {/* Template selection */}
            <ShadcnFormField
              control={form.control}
              name="templateId"
              render={({ field }) => (
                <FormItem>
                  <div className="mb-3 flex items-center justify-between">
                    <FormLabel className="text-sm font-semibold">
                      انتخاب تمپلت پیامک
                    </FormLabel>

                    <Badge variant="outline" className="gap-1">
                      <FileText className="size-3" />
                      {templates?.length} تمپلت
                    </Badge>
                  </div>

                  {isLoadingTemplates ? (
                    <div className="rounded-xl border p-6 text-center text-sm text-muted-foreground">
                      در حال دریافت تمپلت‌ها...
                    </div>
                  ) : templates?.length === 0 ? (
                    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed p-8 text-center">
                      <FileText className="size-8 text-muted-foreground" />
                      <p className="text-sm font-medium">
                        هنوز تمپلت پیامکی ثبت نشده است
                      </p>
                      <p className="text-xs text-muted-foreground">
                        ابتدا یک تمپلت پیامکی ایجاد کنید.
                      </p>
                    </div>
                  ) : (
                    <RadioGroup
                      value={field.value}
                      onValueChange={field.onChange}
                      className="grid gap-3"
                    >
                      {templates.map((template) => {
                        const isSelected = field.value === template._id;

                        return (
                          <label
                            key={template._id}
                            htmlFor={`template-${template._id}`}
                            className={`flex cursor-pointer gap-3 rounded-xl border p-4 transition-colors ${
                              isSelected
                                ? "border-primary bg-primary/5"
                                : "border-border hover:bg-muted/50"
                            }`}
                          >
                            <RadioGroupItem
                              id={`template-${template._id}`}
                              value={template._id}
                              className="mt-1"
                            />

                            <div className="min-w-0 flex-1 space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-sm font-semibold">
                                  {template.name}
                                </span>

                                <div className="flex items-center gap-2">
                                  <Badge variant="secondary">
                                    {template?.variables?.length} متغیر
                                  </Badge>

                                  {isSelected && (
                                    <CheckCircle2 className="size-4 text-primary" />
                                  )}
                                </div>
                              </div>

                              <p className="line-clamp-2 whitespace-pre-wrap text-xs leading-6 text-muted-foreground">
                                {template.content}
                              </p>
                            </div>
                          </label>
                        );
                      })}
                    </RadioGroup>
                  )}

                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          {/* Preview */}
          <SmsTemplatePreview
            name={selectedTemplate?.name}
            content={selectedTemplate?.content ?? ""}
            variables={selectedTemplate?.variables ?? []}
          />
        </form>
      </Form>

      <DialogFooter className="border-t bg-muted/20 px-6 py-4 ">
        <Button
          type="button"
          variant="outline"
          onClick={() => onOpenChange(false)}
          disabled={isPending}
        >
          انصراف
        </Button>

        <Button
          type="submit"
          form="create-sms-campaign-form"
          disabled={
            isPending ||
            isLoadingTemplates ||
            templates.length === 0 ||
            !selectedTemplateId
          }
          className="gap-2"
        >
          {isPending ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              در حال ثبت کمپین...
            </>
          ) : (
            <>
              <Send className="size-4" />
              ایجاد و ارسال کمپین
            </>
          )}
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
