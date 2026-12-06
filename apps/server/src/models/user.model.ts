import mongoose from "mongoose";
import type { UserBankDocument } from "../modules/bank/userBank.model.js";
import type { ContractDocument, ContractStatus } from "./contract.model.js";

export type UserRole = "admin" | "investor" | "reception" | "consultant";

export interface UserDocument extends mongoose.Document {
  firstName: string;
  lastName: string;
  nationalCode: string;
  phoneNumber: string;
  email: string;
  photo?: string;

  birthDate: string;
  birthMonth: number;
  birthDay: number;

  role: UserRole;
  permissions: mongoose.Types.ObjectId[] | [];
  contract?: ContractDocument | null;
  bank?: UserBankDocument | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new mongoose.Schema<UserDocument>(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    nationalCode: { type: String, required: true, unique: true, trim: true },
    phoneNumber: { type: String, required: true, unique: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    photo: String,

    birthDate: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },

    birthMonth: { type: Number, index: true },
    birthDay: { type: Number, index: true },

    role: {
      type: String,
      enum: ["admin", "investor", "reception", "consultant"],
      default: "investor",
      required: true,
    },
    permissions: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Permission" }],
      default: [],
    },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);
userSchema.pre("save", function (this: UserDocument) {
  if (this.isModified("birthDate") && this.birthDate) {
    const [year, month, day] = this.birthDate.split("-").map(Number);
    this.birthMonth = month as number;
    this.birthDay = day as number;
  }
});

userSchema.pre("findOneAndUpdate", function () {
  const update = this.getUpdate() as any;
  const birthDate = update.birthDate ?? update.$set?.birthDate;

  if (birthDate && typeof birthDate === "string") {
    const [year, month, day] = birthDate.split("-").map(Number);
    if (update.$set) {
      update.$set.birthMonth = month;
      update.$set.birthDay = day;
    } else {
      update.birthMonth = month;
      update.birthDay = day;
    }
  }
});
userSchema.virtual("contract", {
  ref: "Contract",
  localField: "_id",
  foreignField: "user",
  justOne: true,
});

userSchema.virtual("bank", {
  ref: "UserBank",
  localField: "_id",
  foreignField: "user",
  justOne: true,
});

userSchema.index({ isActive: 1, birthMonth: 1, birthDay: 1 });
// userSchema.index({ phoneNumber: 1 }, { unique: true });
// userSchema.index({ nationalCode: 1 }, { unique: true });
// userSchema.index({ email: 1 }, { unique: true });

const UserModel = mongoose.model<UserDocument>("User", userSchema);

export default UserModel;
