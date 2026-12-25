import { Control, Controller, FieldPath, FieldValues } from "react-hook-form";

import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import gregorian from "react-date-object/calendars/gregorian";
import gregorian_en from "react-date-object/locales/gregorian_en";

import DatePicker from "react-multi-date-picker";
import DateObject from "react-date-object";

import { CalendarDays } from "lucide-react";
import { Field, FieldError, FieldLabel } from "@repo/ui";

type Props<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
};
export default function CustomDatePicker<T extends FieldValues>({
  control,
  name,
  label,
}: Props<T>) {
  return (
    <Field>
      <FieldLabel className="  text-200   font-medium">{label}</FieldLabel>

      <Controller
        control={control}
        name={name}
        render={({ field, fieldState }) => (
          <div className="grid ">
            <label
              htmlFor={name}
              className=" h-10 gap-1 flex items-center w-full  rounded-lg border border-input bg-transparent/50 py-1 px-2 text-base sm:  text-200   shadow-xs focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <CalendarDays className="size-4 text-muted-foreground" />
              <DatePicker
                id={name}
                calendar={persian}
                locale={persian_fa}
                inputClass="border-none flex-1  outline-none"
                value={
                  field.value
                    ? new DateObject({
                        date: field.value,
                        calendar: gregorian,
                        locale: gregorian_en,
                      }).convert(persian, persian_fa)
                    : ""
                }
                onChange={(date) => {
                  if (date && date.isValid) {
                    field.onChange(
                      date
                        .convert(gregorian, gregorian_en)
                        .format("YYYY-MM-DD"),
                    );
                  } else {
                    field.onChange("");
                  }
                }}
                calendarPosition="top-left"
              />
            </label>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </div>
        )}
      />
    </Field>
  );
}
