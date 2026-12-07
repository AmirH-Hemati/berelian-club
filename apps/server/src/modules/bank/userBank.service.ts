import mongoose, { Types, type ClientSession } from "mongoose";

import UserBankModel from "./userBank.model.js";
import { AppError } from "../../utils/AppError.js";
import type { BankInquiryService } from "../../services/bankInquiry/bankInquiry.service.js";

export type CreateUserBankInput = {
  user: Types.ObjectId;
  iban: string;
  name: string;
  bankName: string;
  isTransferable: boolean;
};

export type UpdateUserBankInput = Partial<Omit<CreateUserBankInput, "user">>;

export class UserBankService {
  constructor(private readonly bankInquiryService: BankInquiryService) {}

  async createUserBank(
    data: CreateUserBankInput,
    session?: mongoose.ClientSession,
  ) {
    const existingBank = await UserBankModel.findOne({
      user: data.user,
    }).session(session ?? null);

    if (existingBank) {
      throw new AppError("اطلاعات بانکی این کاربر قبلاً ثبت شده است", 409);
    }

    const [userBank] = await UserBankModel.create([data], { session });

    return userBank;
  }

  async updateOrCreateUserBank(
    userId: Types.ObjectId,
    data: UpdateUserBankInput,
    session: mongoose.ClientSession,
  ) {
    const normalizedData = {
      ...data,
      ...(data.iban !== undefined && {
        iban: data.iban.replace(/\s/g, "").toUpperCase(),
      }),
      ...(data.name !== undefined && {
        name: data.name.trim(),
      }),
      ...(data.bankName !== undefined && {
        bankName: data.bankName.trim(),
      }),
    };

    const existingBank = await UserBankModel.findOne({
      user: userId,
    }).session(session);

    if (existingBank) {
      Object.assign(existingBank, normalizedData);

      await existingBank.save({ session });

      return existingBank;
    }

    return this.createUserBank(
      {
        ...(normalizedData as CreateUserBankInput),
        user: userId,
      },
      session,
    );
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

  async deleteUserBankByUserId(userId: string, session: ClientSession) {
    return UserBankModel.deleteMany({
      user: userId,
    }).session(session);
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

  async inquiryUserBank(iban: string) {
    const normalizedIban = iban.replace(/\s/g, "").toUpperCase();

    if (!/^IR[0-9]{24}$/.test(normalizedIban)) {
      throw new AppError("شماره شبا معتبر نیست.", 400);
    }

    const bankInfo = await this.bankInquiryService.ibanInquiry(normalizedIban);

    return {
      iban: bankInfo.iban,
      name: bankInfo.name,
      bankName: bankInfo.bankName,
      isTransferable: bankInfo.isTransferable,
    };
  }
}
