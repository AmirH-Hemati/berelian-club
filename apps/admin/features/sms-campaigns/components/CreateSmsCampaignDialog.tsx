"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Form,
  FormItem,
  FormLabel,
  FormMessage,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  ShadcnFormField,
  Spinner,
} from "@repo/ui";

import { SmsTemplatePicker } from "@/features/sms-templates/components/SmsTemplatePicker";
import { SmsTemplatePreview } from "@/features/sms-templates/components/SmsTemplatePreview";
import { useSmsTemplates } from "@/features/sms-templates/hooks/useSmsTemplates";
import { CreateSmsCampaignInput, createSmsCampaignSchema } from "@repo/schema";
import {
  BriefcaseBusiness,
  Headset,
  MessageSquareText,
  Plus,
  Send,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import { useCreateSmsCampaign } from "../hooks/useCreateSmsCampaign";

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

export function CreateSmsCampaignDialog() {
  const [open, setOpen] = useState(false);

  const queryClient = useQueryClient();
  const createCampaignMutation = useCreateSmsCampaign();
  const { templates, isLoading: isLoadingTemplates } = useSmsTemplates();

  const form = useForm<CreateSmsCampaignInput>({
    resolver: zodResolver(createSmsCampaignSchema),
    defaultValues: {
      recipientRole: "all",
      templateId: "",
    },
  });

  const selectedTemplateId = form.watch("templateId");

  const selectedTemplate = useMemo(
    () => templates?.find((t: any) => t._id === selectedTemplateId) ?? null,
    [templates, selectedTemplateId],
  );

  // ریست فرم وقتی دیالوگ بسته می‌شه
  useEffect(() => {
    if (!open) {
      form.reset({ recipientRole: "all", templateId: "" });
    }
  }, [open, form]);

  const handleSubmit = async (values: CreateSmsCampaignInput) => {
    await createCampaignMutation.mutateAsync(values);
    form.reset({ recipientRole: "all", templateId: "" });
    setOpen(false);
    queryClient.invalidateQueries({ queryKey: ["sms-campaigns"] });
  };

  const isPending = createCampaignMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="h-10 gap-2">
          <Plus className="size-4" />
          ایجاد کمپین جدید
        </Button>
      </DialogTrigger>

      <DialogContent
        dir="rtl"
        className="
          w-[calc(100%-2rem)]
          max-w-6xl!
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
                مخاطبان و قالب پیامک را انتخاب کنید تا کمپین ایجاد شود.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <Form {...form}>
          <form
            id="create-sms-campaign-form"
            onSubmit={form.handleSubmit(handleSubmit)}
            className="grid grid-cols-1 items-start gap-6 px-6 lg:grid-cols-[minmax(0,4fr)_2fr]"
          >
            <div className="min-w-0 space-y-5">
              {/* Recipients */}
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
                          recipientOptions?.find((o) => o.value === field.value)
                            ?.description
                        }
                      </p>
                    </div>

                    <FormMessage />
                  </FormItem>
                )}
              />

              <Separator />

              {/* Template picker */}
              {isLoadingTemplates ? (
                <Spinner />
              ) : (
                <SmsTemplatePicker
                  control={form.control}
                  name="templateId"
                  label="انتخاب قالب پیامک"
                  templates={templates}
                  isLoading={isLoadingTemplates}
                />
              )}
            </div>

            {/* Preview */}
            <SmsTemplatePreview
              name={selectedTemplate?.name}
              content={selectedTemplate?.content ?? ""}
              variables={selectedTemplate?.variables ?? []}
            />
          </form>
        </Form>

        <DialogFooter className="border-t bg-muted/20 px-6 py-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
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
    </Dialog>
  );
}
