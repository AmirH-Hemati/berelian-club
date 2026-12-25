"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm, useWatch } from "react-hook-form";

import {
  createUserSchema,
  type CreateUserInputTypes,
  type UserType,
} from "@repo/schema";

import { useGetDefaultPermissions } from "@/features/permissions/hooks/useGetDefaultPermissions";
import { useCreateUser } from "../hooks/useCreateUser";
import { useUpdateUser } from "../hooks/useUpdateUser";

import UserPermissionsStep from "../../permissions/components/UserPermissionsStep";
import InvestorContractStep from "./InvestorContractStep";
import UserFormStepper from "./UserFormStepper";
import UserIdentity from "./UserIdentity";

import { DialogDescription, DialogHeader, DialogTitle } from "@repo/ui";
import { useCreateUserSteps } from "../hooks/useCreateUserSteps";
import InvestorBankStep from "./InvestorBankStep";
import { UserReviewStep } from "./UserReviewStep";

type Props = {
  user?: UserType;
  onCloseDialog: () => void;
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

const PERMISSION_ROLES = ["reception", "consultant"] as const;

const IDENTITY_STEP = "اطلاعات هویتی";
const PERMISSIONS_STEP = "سطح دسترسی";
const CONTRACT_STEP = "اطلاعات قرارداد";
const BANK_STEP = "اطلاعات بانکی";
const REVIEW_STEP = "بازبینی نهایی";

export function CreateUserForm({ user, onCloseDialog }: Props) {
  const { currentStep, nextStep, previousStep, goToStep } =
    useCreateUserSteps();
  const { createUser, isCreating } = useCreateUser();
  const { updateUser, isUpdating } = useUpdateUser();
  const { getDefaultPermissions, isLoadingDefaults } =
    useGetDefaultPermissions();

  const editId = user?._id || "";
  const isEditSession = Boolean(editId);
  const isWorking = isCreating || isUpdating;

  const form = useForm<CreateUserInputTypes>({
    resolver: zodResolver(createUserSchema),

    defaultValues: isEditSession
      ? {
          ...user,
          birthDate: user?.birthDate || "",

          contract: {
            startDate: user?.contract?.startDate || "",
            endDate: user?.contract?.endDate || "",
          },

          bank: {
            iban: user?.bank?.iban || "",
            name: user?.bank?.name || "",
            bankName: user?.bank?.bankName || "",
            isTransferable: user?.bank?.isTransferable,
          },

          role: user?.role || "investor",
          permissions: user?.permissions || [],
        }
      : {
          firstName: "",
          lastName: "",
          phoneNumber: "",
          nationalCode: "",
          email: "",
          birthDate: "",
          role: "investor",
          permissions: [],
          contract: {
            startDate: "",
            endDate: "",
          },
          bank: {
            iban: "",
            name: "",
            bankName: "",
            isTransferable: undefined,
          },
        },
  });
  const selectedRole = useWatch({
    control: form.control,
    name: "role",
  });

  const isInvestor = selectedRole === "investor";

  const needsPermissions = PERMISSION_ROLES.includes(
    selectedRole as (typeof PERMISSION_ROLES)[number],
  );
  const visibleSteps = [
    IDENTITY_STEP,
    ...(needsPermissions ? [PERMISSIONS_STEP] : []),
    ...(isInvestor ? [CONTRACT_STEP, BANK_STEP] : []),
    REVIEW_STEP,
  ];

  const handleSubmit = (values: CreateUserInputTypes) => {
    const { contract, bank, ...userData } = values;

    const payload: CreateUserInputTypes = {
      ...userData,

      ...(values.role === "investor"
        ? {
            contract,
            bank,
          }
        : {}),
    };

    if (isEditSession) {
      updateUser({ id: editId, data: payload }, { onSuccess: onCloseDialog });
    } else {
      createUser(payload, { onSuccess: onCloseDialog });
    }
  };

  const handleRoleChange = async (role: CreateUserInputTypes["role"]) => {
    form.setValue("role", role, {
      shouldDirty: true,
      shouldValidate: true,
    });

    goToStep(1);

    form.clearErrors("root.permissions");

    if (!PERMISSION_ROLES.includes(role as any)) {
      form.setValue("permissions", [], {
        shouldDirty: true,
        shouldValidate: true,
      });

      return;
    }

    try {
      const permissionIds = await getDefaultPermissions(role);

      if (form.getValues("role") !== role) return;

      form.setValue("permissions", permissionIds, {
        shouldDirty: true,
        shouldValidate: true,
      });
    } catch {
      form.setValue("permissions", [], {
        shouldDirty: true,
        shouldValidate: true,
      });

      form.setError("root.permissions", {
        type: "server",
        message: "دریافت دسترسی‌های پیش‌فرض با خطا مواجه شد.",
      });
    }
  };
  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {isEditSession ? "ویرایش اطلاعات کاربر" : "ایجاد کاربر جدید"}
        </DialogTitle>

        <DialogDescription>
          اطلاعات کاربر و سطح دسترسی موردنیاز او را مشخص کنید.
        </DialogDescription>
      </DialogHeader>

      <div className="mt-5 mb-2">
        <UserFormStepper currentStep={currentStep} steps={visibleSteps} />
      </div>
      <FormProvider {...form}>
        <form className="mt-5 flex flex-col gap-6">
          {currentStep === 1 && (
            <UserIdentity
              role={selectedRole}
              handleRoleChange={handleRoleChange}
              nextStep={nextStep}
              isEditSession={isEditSession}
              editId={editId}
              isSubmitting={isWorking}
            />
          )}

          {currentStep === 2 && needsPermissions && (
            <UserPermissionsStep onNext={nextStep} onPrevious={previousStep} />
          )}

          {currentStep === 2 && isInvestor && (
            <InvestorContractStep onNext={nextStep} onPrevious={previousStep} />
          )}

          {currentStep === 3 && isInvestor && (
            <InvestorBankStep onPrevious={previousStep} onNext={nextStep} />
          )}
          {currentStep === visibleSteps.length && (
            <UserReviewStep
              onPrevious={previousStep}
              onEditStep={goToStep}
              onSubmit={form.handleSubmit(handleSubmit)}
              isSubmitting={isWorking}
              isEditSession={isEditSession}
            />
          )}

          {form.formState.errors.root?.duplicateCheck && (
            <p className="  text-200   text-destructive">
              {form.formState.errors.root.duplicateCheck.message}
            </p>
          )}

          {form.formState.errors.root?.permissions && (
            <p className="  text-200   text-destructive">
              {form.formState.errors.root.permissions.message}
            </p>
          )}
        </form>
      </FormProvider>
    </>
  );
}
