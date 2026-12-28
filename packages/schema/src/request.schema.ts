import { z } from "zod";
import { UserType } from "./user.schema.js";

export const createRequestSchema = z.object({
  type: z
    .enum(
      [
        "renew_contract",
        "increase_capital",
        "decrease_capital",
        "cancel_contract",
      ],
      "لطفا نوع درخواست خود را انتخاب کنید",
    )
    .nonoptional("نوع درخواست الزامی است"),

  description: z
    .string()
    .nonempty("توضیحات درخواست الزامی است")
    .min(5, "توضیحات باید بیشتر از 5 حرف باشد"),
});

export type CreateRequestTypes = z.infer<typeof createRequestSchema>;

export interface RequestType extends CreateRequestTypes {
  _id: string;
  investor: UserType;
  assignedTo: {
    _id: string;
    firstName: string;
    lastName: string;
    photo: string;
  } | null;
  assignedAt: Date | null;
  type:
    | "renew_contract"
    | "increase_capital"
    | "decrease_capital"
    | "cancel_contract";
  status: "pending" | "approved" | "completed" | "cancelled";
  cancellationReason?: string;
  cancelledBy?: { firstName: string; lastName: string };
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
