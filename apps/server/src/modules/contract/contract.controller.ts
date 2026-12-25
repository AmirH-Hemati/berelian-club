import type { NextFunction, Request, Response } from "express";

import CatchError from "../../utils/catchAsync.js";
import type { UserDocument } from "../../models/user.model.js";
import { contractService } from "../../container/index.js";

export const createContract = CatchError(
  async (req: Request, res: Response) => {
    const user = req.user as UserDocument;

    const contract = await contractService.createContract(req.body);

    res.status(201).json({
      status: "success",
      data: {
        contract,
      },
    });
  },
);

export const getAllContracts = CatchError(
  async (req: Request, res: Response) => {
    const user = req.user as UserDocument;

    const result = await contractService.getAllContracts(user.role, req.query);
    return res.status(200).json({
      status: "success",
      data: result.contracts,
      pagination: result.pagination,
    });
  },
);

export const getContract = CatchError(async (req: Request, res: Response) => {
  const user = req.user as UserDocument;

  const contract = await contractService.getContractById(
    req.params.id as string,
    user._id.toString(),
    user.role,
  );

  res.status(200).json({
    status: "success",
    data: {
      contract,
    },
  });
});

export const updateContract = CatchError(
  async (req: Request, res: Response) => {
    const user = req.user as UserDocument;

    const contract = await contractService.updateContract(
      req.params.id as string,
      req.body,
      user.role,
    );

    res.status(200).json({
      status: "success",
      data: {
        contract,
      },
    });
  },
);

export const deleteContract = CatchError(
  async (req: Request, res: Response) => {
    const user = req.user as UserDocument;

    await contractService.deleteContract(req.params.id as string, user.role);

    res.status(204).json({
      status: "success",
      data: null,
    });
  },
);

export async function sendContractReminder(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const result = await contractService.sendContractReminder(req.body);

    return res.status(202).json({
      success: true,
      message: "پیامک‌ها با موفقیت در صف ارسال قرار گرفتند.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
