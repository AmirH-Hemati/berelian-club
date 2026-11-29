import { z } from "zod";

export const createSmsTemplateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "نام قالب حداقل باید ۳ کاراکتر باشد")
    .max(100, "نام قالب نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد"),

  description: z
    .string()
    .trim()
    .max(500, "توضیحات نمی‌تواند بیشتر از ۵۰۰ کاراکتر باشد")
    .optional(),

  content: z
    .string()
    .trim()
    .min(1, "متن پیامک نمی‌تواند خالی باشد")
    .max(2000, "متن پیامک نمی‌تواند بیشتر از ۲۰۰۰ کاراکتر باشد"),
});

export const updateSmsTemplateSchema = createSmsTemplateSchema
  .partial()
  .extend({
    isActive: z.boolean().optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    "حداقل یک فیلد برای ویرایش ارسال کنید",
  );

export const smsTemplateIdSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, "شناسه قالب معتبر نیست"),
});

export const getSmsTemplatesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  isActive: z.enum(["true", "false"]).optional(),
});

export type CreateSmsTemplateBody = z.infer<typeof createSmsTemplateSchema>;

export type UpdateSmsTemplateBody = z.infer<typeof updateSmsTemplateSchema>;
