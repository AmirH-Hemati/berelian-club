import { z } from "zod";

const dateStringSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "فرمت تاریخ باید YYYY-MM-DD باشد")
  .refine((val) => !isNaN(Date.parse(val)), {
    message: "تاریخ معتبر نیست",
  });

export const createUserSchema = z
  .object({
    firstName: z
      .string()
      .nonempty("نام کاربر نمی‌تواند خالی باشد")
      .min(3, "نام حداقل 3 کاراکتر است"),

    lastName: z
      .string()
      .nonempty("نام خانوادگی کاربر نمی‌تواند خالی باشد")
      .min(3, "نام خانوادگی حداقل 3 کاراکتر است"),

    phoneNumber: z
      .string()
      .nonempty("شماره موبایل کاربر نمی‌تواند خالی باشد")
      .regex(/^09[0-9]{9}$/, "شماره موبایل معتبر نیست"),

    nationalCode: z
      .string()
      .nonempty("کد ملی کاربر نمی‌تواند خالی باشد")
      .length(10, "کد ملی باید ۱۰ رقم باشد"),

    email: z.email("ایمیل معتبر نیست").nonempty("ایمیل نمی‌تواند خالی باشد"),

    birthDate: dateStringSchema,

    role: z.enum(["admin", "investor", "reception", "consultant"]),

    permissions: z.array(z.string()).optional(),

    contract: z
      .object({
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      })
      .optional(),

    // اطلاعات بانکی دریافتی از استعلام
    bank: z
      .object({
        cardNumber: z.string().optional(),
        accountHolderName: z.string().optional(),
        iban: z.string().optional(),
        bankName: z.string().optional(),
      })
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.role !== "investor") return;

    // Contract validation
    const startDate = data.contract?.startDate;
    const endDate = data.contract?.endDate;

    if (!startDate) {
      ctx.addIssue({
        code: "custom",
        path: ["contract", "startDate"],
        message: "تاریخ شروع قرارداد الزامی است",
      });
    } else if (!dateStringSchema.safeParse(startDate).success) {
      ctx.addIssue({
        code: "custom",
        path: ["contract", "startDate"],
        message: "فرمت تاریخ باید YYYY-MM-DD باشد",
      });
    }

    if (!endDate) {
      ctx.addIssue({
        code: "custom",
        path: ["contract", "endDate"],
        message: "تاریخ پایان قرارداد الزامی است",
      });
    } else if (!dateStringSchema.safeParse(endDate).success) {
      ctx.addIssue({
        code: "custom",
        path: ["contract", "endDate"],
        message: "فرمت تاریخ باید YYYY-MM-DD باشد",
      });
    }

    if (
      startDate &&
      endDate &&
      dateStringSchema.safeParse(startDate).success &&
      dateStringSchema.safeParse(endDate).success &&
      endDate <= startDate
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["contract", "endDate"],
        message: "تاریخ پایان باید بعد از تاریخ شروع باشد",
      });
    }

    // Bank validation
    const cardNumber = data.bank?.cardNumber?.replace(/\D/g, "");
    const accountHolderName = data.bank?.accountHolderName?.trim();
    const iban = data.bank?.iban?.replace(/\s/g, "").toUpperCase();
    const bankName = data.bank?.bankName?.trim();

    if (!cardNumber) {
      ctx.addIssue({
        code: "custom",
        path: ["bank", "cardNumber"],
        message: "شماره کارت الزامی است",
      });
    } else if (!/^\d{16}$/.test(cardNumber)) {
      ctx.addIssue({
        code: "custom",
        path: ["bank", "cardNumber"],
        message: "شماره کارت باید ۱۶ رقم باشد",
      });
    }

    if (!accountHolderName) {
      ctx.addIssue({
        code: "custom",
        path: ["bank", "accountHolderName"],
        message: "نام صاحب حساب الزامی است",
      });
    }

    if (!iban) {
      ctx.addIssue({
        code: "custom",
        path: ["bank", "iban"],
        message: "شماره شبا الزامی است",
      });
    } else if (!/^IR\d{24}$/.test(iban)) {
      ctx.addIssue({
        code: "custom",
        path: ["bank", "iban"],
        message: "شماره شبا باید با IR شروع شود و ۲۶ کاراکتر باشد",
      });
    }

    if (!bankName) {
      ctx.addIssue({
        code: "custom",
        path: ["bank", "bankName"],
        message: "نام بانک الزامی است",
      });
    }
  })
  .superRefine((data, ctx) => {
    if (
      (data.role === "reception" || data.role === "consultant") &&
      (!data.permissions || data.permissions.length === 0)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["permissions"],
        message: "حداقل یک سطح دسترسی باید انتخاب شود",
      });
    }
  });

export const checkUserDuplicatesSchema = z
  .object({
    phoneNumber: z
      .string()
      .regex(/^09[0-9]{9}$/, "شماره موبایل معتبر نیست")
      .optional(),

    nationalCode: z
      .string()
      .regex(/^\d{10}$/, "کد ملی معتبر نیست")
      .optional(),

    email: z.email("ایمیل معتبر نیست").optional(),

    excludeUserId: z
      .string()
      .regex(/^[a-f\d]{24}$/i, "شناسه کاربر معتبر نیست")
      .optional(),
  })
  .refine(
    (data) => Boolean(data.phoneNumber || data.nationalCode || data.email),
    {
      message: "حداقل یک فیلد برای بررسی لازم است",
    },
  );

export type CheckUserDuplicatesInput = z.infer<
  typeof checkUserDuplicatesSchema
>;

export const updateUserSchema = createUserSchema;

export type CreateUserInputTypes = z.infer<typeof createUserSchema>;
export type updateUserInputTypes = z.infer<typeof updateUserSchema>;
export type ContractStatus = "not_started" | "active" | "expired";

export interface UserContractType {
  startDate?: string;
  endDate?: string;
  status: ContractStatus;
  contractDaysRemaining: number;
  contractProgress: number;
}
export interface UserType extends Omit<CreateUserInputTypes, "contract"> {
  _id: string;
  role: "admin" | "investor" | "reception" | "consultant";
  isActive: boolean;
  photo?: string;
  createdAt: Date;
  updatedAt: Date;

  contract?: UserContractType;
}
