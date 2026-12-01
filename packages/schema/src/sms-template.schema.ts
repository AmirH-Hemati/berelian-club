import { z } from "zod";

export const smsTemplateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "نام قالب را وارد کنید")
    .max(100, "نام قالب نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد"),

  description: z
    .string()
    .trim()
    .min(1, "توضیحات قالب را وارد کنید")
    .max(500, "توضیحات نمی‌تواند بیشتر از ۵۰۰ کاراکتر باشد"),

  content: z
    .string()
    .trim()
    .min(1, "متن پیامک را وارد کنید")
    .max(2000, "متن پیامک نمی‌تواند بیشتر از ۲۰۰۰ کاراکتر باشد"),
});

export type SmsTemplateFormValues = z.infer<typeof smsTemplateSchema>;
