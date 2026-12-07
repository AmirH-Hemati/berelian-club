import mongoose, { Types } from "mongoose";

export interface UserBankVirtual {
  _id: mongoose.Types.ObjectId;
  iban: string;
  name: string;
  bankName: string;
  isTransferable: boolean;
}

export interface UserBankDocument extends mongoose.Document {
  user: mongoose.Types.ObjectId;
  iban: string;
  name: string;
  bankName: string;
  isTransferable: boolean;
  createdAt: Date;
  updatedAt: Date;
}


export interface UserBank {
  user: Types.ObjectId;
  iban: string;
  name: string;
  bankName: string;
  isTransferable: boolean;
}

const userBankSchema = new mongoose.Schema<UserBank>(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    iban: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    bankName: {
      type: String,
      required: true,
    },
    isTransferable: {
      type: Boolean,
      required: true,
    },
  },
  { timestamps: true },
);

const UserBankModel =
  (mongoose.models.UserBank as mongoose.Model<UserBank> | undefined) ??
  mongoose.model<UserBank>("UserBank", userBankSchema);

export default UserBankModel;
