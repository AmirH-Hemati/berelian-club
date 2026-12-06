import mongoose from "mongoose";

export interface UserBankVirtual {
  _id: mongoose.Types.ObjectId;
  cardNumber: string;
  bankName: string;
  iban: string;
  accountHolderName: string;
}
export interface UserBankDocument extends mongoose.Document {
  user: mongoose.Types.ObjectId;
  cardNumber: string;
  bankName: string;
  iban: string;
  accountHolderName: string;
  createdAt: Date;
  updatedAt: Date;
}

const userBankSchema = new mongoose.Schema<UserBankDocument>(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    cardNumber: {
      type: String,
      required: true,
      trim: true,
      match: /^[0-9]{16}$/,
    },

    bankName: {
      type: String,
      required: true,
      trim: true,
    },

    iban: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      match: /^IR[0-9]{24}$/,
    },

    accountHolderName: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

const UserBankModel = mongoose.model<UserBankDocument>(
  "UserBank",
  userBankSchema,
);

export default UserBankModel;
