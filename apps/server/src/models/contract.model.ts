import mongoose from "mongoose";

export type ContractStatus = "not_started" | "active" | "expired";

export interface ContractDocument extends mongoose.Document {
  user: mongoose.Types.ObjectId;
  startDate: string;
  endDate: string;
  contractFile?: string;

  createdAt: Date;
  updatedAt: Date;

  status: ContractStatus;
  contractDaysRemaining: number;
  contractProgress: number;
}

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

function isValidDate(value: string): boolean {
  if (!dateRegex.test(value)) return false;

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

const contractSchema = new mongoose.Schema<ContractDocument>(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    startDate: {
      type: String,
      required: true,
      match: dateRegex,
      // validate: {
      //   validator: isValidDate,
      //   message: "Invalid start date format or value",
      // },
    },

    endDate: {
      type: String,
      required: true,
      match: dateRegex,
      // validate: {
      //   validator: isValidDate,
      //   message: "Invalid end date format or value",
      // },
    },

    contractFile: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// اعتبارسنجی تاریخ پایان
// contractSchema.pre("validate", function () {
//   if (
//     this.startDate &&
//     this.endDate &&
//     isValidDate(this.startDate) &&
//     isValidDate(this.endDate) &&
//     this.endDate < this.startDate
//   ) {
//     this.invalidate("endDate", "End date must be after or equal to start date");
//   }
// });

// وضعیت قرارداد
contractSchema.virtual("status").get(function (): ContractStatus {
  const today = new Date().toISOString().slice(0, 10);

  if (today < this.startDate) return "not_started";
  if (today > this.endDate) return "expired";

  return "active";
});

// روزهای باقی‌مانده
contractSchema.virtual("contractDaysRemaining").get(function () {
  const today = new Date().toISOString().slice(0, 10);

  const start = new Date(`${today}T00:00:00.000Z`);
  const end = new Date(`${this.endDate}T00:00:00.000Z`);

  const diff = end.getTime() - start.getTime();

  return Math.max(0, Math.ceil(diff / 86400000));
});

// درصد پیشرفت قرارداد
contractSchema.virtual("contractProgress").get(function () {
  const start = new Date(`${this.startDate}T00:00:00.000Z`).getTime();
  const end = new Date(`${this.endDate}T00:00:00.000Z`).getTime();
  const today = new Date().toISOString().slice(0, 10);
  const now = new Date(`${today}T00:00:00.000Z`).getTime();

  if (end <= start) {
    return now >= end ? 100 : 0;
  }

  if (now < start) return 0;
  if (now >= end) return 100;

  return Math.round(((now - start) / (end - start)) * 100);
});

export const ContractModel = mongoose.model<ContractDocument>(
  "Contract",
  contractSchema,
);
