"use client";

import CustomDatePicker from "@/components/CustomDatePicker";
import type { CreateUserInputTypes } from "@repo/schema";
import {
  Field,
  FieldError,
  FieldLabel,
  FormField,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui";
import {
  BriefcaseBusiness,
  Headset,
  IdCard,
  Mail,
  Phone,
  Shield,
  User,
} from "lucide-react";
import { useState } from "react";
import { Controller, useFormContext } from "react-hook-form";

import { useCheckUserDuplicates } from "../hooks/useCheckUserDuplicates";
import UserFormActions from "./UserFormActions";

type Props = {
  role: CreateUserInputTypes["role"];
  handleRoleChange: (value: CreateUserInputTypes["role"]) => void;
  nextStep: () => void;
  isEditSession?: boolean;
  editId?: string;
  isSubmitting?: boolean;
};

const IDENTITY_FIELDS = [
  "firstName",
  "lastName",
  "phoneNumber",
  "nationalCode",
  "email",
  "birthDate",
  "role",
] as const;

export default function UserIdentity({
  role,
  handleRoleChange,
  nextStep,
  isEditSession = false,
  editId = "",
  isSubmitting = false,
}: Props) {
  const { control, trigger, getValues, getFieldState, clearErrors, setError } =
    useFormContext<CreateUserInputTypes>();

  const [isCheckingIdentity, setIsCheckingIdentity] = useState(false);

  const { checkUserDuplicates, isChecking } = useCheckUserDuplicates();

  const handleIdentityNext = async () => {
    if (isCheckingIdentity || isChecking || isSubmitting) return;

    const isValid = await trigger(IDENTITY_FIELDS);

    if (!isValid) return;

    const duplicateFields = ["phoneNumber", "nationalCode", "email"] as const;

    duplicateFields.forEach((name) => {
      if (getFieldState(name).error?.type === "duplicate") {
        clearErrors(name);
      }
    });

    clearErrors("root.duplicateCheck");

    const values = getValues();

    setIsCheckingIdentity(true);

    try {
      const result = await checkUserDuplicates({
        phoneNumber: values.phoneNumber,
        nationalCode: values.nationalCode,
        ...(values.email.trim() && {
          email: values.email.trim(),
        }),
        ...(isEditSession && {
          excludeUserId: editId,
        }),
      });

      let hasDuplicate = false;

      if (result.phoneNumber) {
        setError("phoneNumber", {
          type: "duplicate",
          message: "این شماره موبایل قبلاً ثبت شده است",
        });
        hasDuplicate = true;
      }

      if (result.nationalCode) {
        setError("nationalCode", {
          type: "duplicate",
          message: "این کد ملی قبلاً ثبت شده است",
        });
        hasDuplicate = true;
      }

      if (result.email) {
        setError("email", {
          type: "duplicate",
          message: "این ایمیل قبلاً ثبت شده است",
        });
        hasDuplicate = true;
      }

      if (hasDuplicate) return;

      // اطلاعات هویتی معتبر است؛ رفتن به مرحله بعد
      nextStep();
    } catch {
      setError("root.duplicateCheck", {
        type: "server",
        message: "بررسی اطلاعات با خطا مواجه شد. لطفاً دوباره تلاش کنید.",
      });
    } finally {
      setIsCheckingIdentity(false);
    }
  };

  const isLoading = isCheckingIdentity || isChecking || isSubmitting;

  return (
    <div className="space-y-5">
      <div>
        <h3 className="font-semibold">اطلاعات هویتی کاربر</h3>
        <p className="mt-1   text-200   text-muted-foreground">
          اطلاعات شخصی و راه‌های ارتباطی کاربر را وارد کنید.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField
          name="firstName"
          control={control}
          label="نام"
          placeholder="مثال: رضا"
          icon={User}
        />

        <FormField
          name="lastName"
          control={control}
          label="نام خانوادگی"
          placeholder="مثال: حسینی"
          icon={User}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField
          name="phoneNumber"
          control={control}
          label="شماره موبایل"
          placeholder="۰۹۱۲۳۴۵۶۷۸۹"
          icon={Phone}
        />

        <FormField
          name="nationalCode"
          control={control}
          label="کد ملی"
          placeholder="۱۲۳۴۵۶۷۸۹۰"
          icon={IdCard}
        />
      </div>

      <FormField
        name="email"
        control={control}
        label="ایمیل"
        type="email"
        placeholder="example@gmail.com"
        icon={Mail}
      />

      <Controller
        name="role"
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="role">نقش کاربر</FieldLabel>

            <Select
              value={field.value}
              onValueChange={(value) =>
                handleRoleChange(value as CreateUserInputTypes["role"])
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="انتخاب نقش کاربر" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="admin">
                  <div className="flex items-center gap-2">
                    <Shield className="size-4 text-red-500" />
                    <span>ادمین</span>
                  </div>
                </SelectItem>

                <SelectItem value="investor">
                  <div className="flex items-center gap-2">
                    <User className="size-4 text-blue-500" />
                    <span>سرمایه‌گذار</span>
                  </div>
                </SelectItem>

                <SelectItem value="reception">
                  <div className="flex items-center gap-2">
                    <Headset className="size-4 text-green-500" />
                    <span>پذیرش</span>
                  </div>
                </SelectItem>

                <SelectItem value="consultant">
                  <div className="flex items-center gap-2">
                    <BriefcaseBusiness className="size-4 text-purple-500" />
                    <span>مشاور</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>

            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <CustomDatePicker control={control} name="birthDate" label="تاریخ تولد" />

      <UserFormActions
        isFirstStep
        isLoading={isLoading}
        onNext={handleIdentityNext}
      />
    </div>
  );
}
