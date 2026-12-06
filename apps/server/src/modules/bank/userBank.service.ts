import mongoose, { Types } from "mongoose";

import UserBankModel from "./userBank.model.js";
import UserModel from "../../models/user.model.js";
import { AppError } from "../../utils/AppError.js";
import type { BankInquiryService } from "../../services/bankInquiry/bankInquiry.service.js";

export type CreateUserBankInput = {
  user: Types.ObjectId;
  cardNumber: string;
  bankName: string;
  iban: string;
  accountHolderName: string;
};

export type UpdateUserBankInput = Partial<Omit<CreateUserBankInput, "user">>;

export class UserBankService {
  constructor(private readonly bankInquiryService: BankInquiryService) {}

  // private async validateInvestor(userId: string) {
  //   if (!mongoose.isValidObjectId(userId)) {
  //     throw new AppError("شناسه کاربر معتبر نیست", 400);
  //   }

  //   const user = await UserModel.findById(userId).select("_id role");

  //   if (!user) {
  //     throw new AppError("کاربر موردنظر پیدا نشد", 404);
  //   }

  //   if (user.role !== "investor") {
  //     throw new AppError(
  //       "اطلاعات بانکی فقط برای سرمایه‌گذاران قابل ثبت است",
  //       400,
  //     );
  //   }

  //   return user;
  // }

  async createUserBank(
    data: CreateUserBankInput,
    session?: mongoose.ClientSession,
  ) {
    const existingBank = await UserBankModel.findOne({
      user: data.user,
    });

    if (existingBank) {
      throw new AppError("اطلاعات بانکی این کاربر قبلاً ثبت شده است", 409);
    }

    const [userBank] = await UserBankModel.create([data], { session });

    return userBank;
  }

  async updateOrCreateUserBank(
    userId: mongoose.Types.ObjectId,
    data: Partial<Omit<CreateUserBankInput, "user">>,
    session: mongoose.ClientSession,
  ) {
    const existingBank = await UserBankModel.findOne({
      user: userId,
    }).session(session);

    const bankData = {
      ...data,
      user: userId,
    };

    if (existingBank) {
      return UserBankModel.findOneAndUpdate(
        { _id: existingBank._id },
        { $set: bankData },
        {
          new: true,
          runValidators: true,
          session,
        },
      );
    }

    return this.createUserBank(bankData as CreateUserBankInput, session);
  }

  async getUserBank(userId: string) {
    const userBank = await UserBankModel.findOne({
      user: userId,
    });

    if (!userBank) {
      throw new AppError("اطلاعات بانکی برای این کاربر ثبت نشده است", 404);
    }

    return userBank;
  }

  async updateUserBank(userId: string, data: UpdateUserBankInput) {
    const userBank = await UserBankModel.findOneAndUpdate(
      { user: userId },
      { $set: data },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!userBank) {
      throw new AppError("اطلاعات بانکی برای این کاربر ثبت نشده است", 404);
    }

    return userBank;
  }

  async deleteUserBank(userId: string) {
    const userBank = await UserBankModel.findOneAndDelete({
      user: userId,
    });

    if (!userBank) {
      throw new AppError("اطلاعات بانکی برای این کاربر ثبت نشده است", 404);
    }

    return userBank;
  }

  async inquiryUserBank(cardNumber: string) {
    const bankInfo = await this.bankInquiryService.cardToIban(cardNumber);

    return {
      cardNumber,
      ...bankInfo,
    };
  }
}
