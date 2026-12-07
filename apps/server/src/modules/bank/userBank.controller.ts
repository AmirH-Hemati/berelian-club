import type { Request, Response } from "express";

import { userBankService } from "../../container/index.js";
import CatchError from "../../utils/catchAsync.js";
import type { UserDocument } from "../../models/user.model.js";
import { AppError } from "../../utils/AppError.js";

export const createUserBank = CatchError(
  async (req: Request, res: Response) => {
    const userBank = await userBankService.createUserBank({
      ...req.body,
      user: req.params.userId,
    });

    res.status(201).json({
      status: "success",
      message: "اطلاعات بانکی با موفقیت ثبت شد",
      data: {
        userBank,
      },
    });
  },
);

export const getUserBank = CatchError(async (req: Request, res: Response) => {
  const userId = (req.user as UserDocument)._id.toString();

  const userBank = await userBankService.getUserBank(userId);

  res.status(200).json({
    status: "success",
    data: {
      userBank,
    },
  });
});

// export const updateUserBank = CatchError(
//   async (req: Request, res: Response) => {
//     const userId = (req.user as UserDocument)._id.toString();

//     const userBank = await userBankService.updateUserBank(userId, req.body);

//     res.status(200).json({
//       status: "success",
//       message: "اطلاعات بانکی با موفقیت ویرایش شد",
//       data: {
//         userBank,
//       },
//     });
//   },
// );

export const deleteUserBank = CatchError(
  async (req: Request, res: Response) => {
    await userBankService.deleteUserBank(req.params.userId as string);

    res.status(204).send();
  },
);

export const inquiryUserBank = CatchError(
  async (req: Request, res: Response) => {
    const { iban } = req.body;

    if (typeof iban !== "string" || !iban.trim()) {
      throw new AppError("شماره شبا الزامی است.", 400);
    }

    const bankInfo = await userBankService.inquiryUserBank(iban);

    res.status(200).json({
      status: "success",
      message: "استعلام اطلاعات بانکی با موفقیت انجام شد",
      data: {
        bankInfo,
      },
    });
  },
);
