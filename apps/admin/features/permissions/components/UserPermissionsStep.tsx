"use client";

import { Controller, useFormContext } from "react-hook-form";
import { Checkbox, Field, FieldError, Spinner } from "@repo/ui";

import type { CreateUserInputTypes } from "@repo/schema";
import { useGetPermissions } from "@/features/permissions/hooks/useGetPermissions";
import UserFormActions from "@/features/users/components/UserFormActions";

type Props = {
  onPrevious: () => void;
  onNext: () => void;
};

export default function UserPermissionsStep({ onPrevious, onNext }: Props) {
  const { permissions, isLoading, isError } = useGetPermissions();

  const { control, trigger } = useFormContext<CreateUserInputTypes>();

  const handleNext = async () => {
    const isValid = await trigger("permissions");

    if (!isValid) return;

    onNext();
  };

  if (isLoading) return <Spinner />;

  if (isError) {
    return (
      <p className="  text-200   text-destructive">
        دریافت دسترسی‌ها با خطا مواجه شد.
      </p>
    );
  }

  return (
    <div className="space-y-5">
      <Controller
        name="permissions"
        control={control}
        render={({ field, fieldState }) => {
          const selectedPermissions = field.value ?? [];

          const togglePermission = (id: string, checked: boolean) => {
            const nextPermissions = checked
              ? [...selectedPermissions, id]
              : selectedPermissions.filter((item) => item !== id);

            field.onChange(nextPermissions);
          };

          return (
            <Field data-invalid={fieldState.invalid} className="gap-4">
              <div>
                <h3 className="font-semibold text-foreground">
                  تعیین سطح دسترسی کاربر
                </h3>

                <p className="mt-1   text-200   text-muted-foreground">
                  دسترسی‌های موردنیاز این کاربر را انتخاب کنید. امکان انتخاب
                  چندین دسترسی وجود دارد.
                </p>
              </div>

              <div className="space-y-4">
                {permissions?.map((group: any) => {
                  const groupIds = group.permissions.map(
                    (permission: any) => permission._id,
                  );

                  const selectedCount = groupIds.filter((id: any) =>
                    selectedPermissions.includes(id),
                  ).length;

                  const isAllSelected =
                    groupIds.length > 0 && selectedCount === groupIds.length;

                  return (
                    <div
                      key={group.group}
                      className="space-y-3 rounded-xl border p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h4 className="  text-200   font-medium">
                            {group.title}
                          </h4>

                          <p className="mt-1   text-100   text-muted-foreground">
                            {group.description}
                          </p>
                        </div>

                        <button
                          type="button"
                          className="whitespace-nowrap   text-100   text-primary hover:underline"
                          onClick={() => {
                            if (isAllSelected) {
                              field.onChange(
                                selectedPermissions.filter(
                                  (id) => !groupIds.includes(id),
                                ),
                              );
                            } else {
                              field.onChange([
                                ...new Set([
                                  ...selectedPermissions,
                                  ...groupIds,
                                ]),
                              ]);
                            }
                          }}
                        >
                          {isAllSelected ? "لغو انتخاب همه" : "انتخاب همه"}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {group.permissions.map((permission: any) => (
                          <label
                            key={permission._id}
                            className="flex cursor-pointer items-center gap-2.5 rounded-lg p-2 hover:bg-muted/60"
                          >
                            <Checkbox
                              checked={selectedPermissions.includes(
                                permission._id,
                              )}
                              onCheckedChange={(checked) =>
                                togglePermission(
                                  permission._id,
                                  checked === true,
                                )
                              }
                            />

                            <span className="  text-200  ">
                              {permission.label}
                            </span>
                          </label>
                        ))}
                      </div>

                      <div className="  text-100   text-muted-foreground">
                        {selectedCount} از {group.permissions.length} دسترسی
                        انتخاب شده
                      </div>
                    </div>
                  );
                })}
              </div>

              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          );
        }}
      />

      <UserFormActions
        onPrevious={onPrevious}
        onNext={handleNext}
        isLoading={false}
      />
    </div>
  );
}
