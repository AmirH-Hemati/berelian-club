import type { NextFunction, Request, Response } from "express";
import userModel, {
  type UserDocument,
  type UserRole,
} from "../../models/user.model.js";
import { deleteOne, updateOne } from "../../controllers/handlerFactory.js";
import CatchError from "../../utils/catchAsync.js";
import { userService } from "../../container/index.js";

export const createUser = CatchError(async (req, res, next) => {
  const user = await userService.createUser(req.body);

  res.status(201).json({
    status: "success",
    data: user,
  });
});

export const getUser = CatchError(async (req, res) => {
  const user = await userService.getUser(req.params.id as string);

  res.status(200).json({
    status: "success",
    data: user,
  });
});

export const getUsers = CatchError(async (req, res) => {
  const results = await userService.getUsers(req.query);

  res.status(200).json({
    status: "success",
    data: results.users,
    pagination: results.pagination,
  });
});

export const checkDuplicates = CatchError(async (req, res) => {
  const result = await userService.checkDuplicates(req.body);

  res.status(200).json({
    status: "success",
    data: result,
  });
});
export const updateUser = CatchError(async (req, res, next) => {
  const user = await userService.updateUser(req.params.id as string, req.body);

  res.status(200).json({
    status: "success",
    message: "اطلاعات کاربر با موفقیت بروزرسانی شد.",
    data: {
      user,
    },
  });
});

export const deleteUser = CatchError(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;

    const result = await userService.deleteUser(id as string);

    return res.status(200).json({
      success: true,
      message: "کاربر و اطلاعات وابسته با موفقیت حذف شدند",
      data: result,
    });
  },
);
export const setUserId = (req: Request, res: Response, next: NextFunction) => {
  const userId = (req.user as UserDocument)._id.toString();
  if (!req.params.id) req.params.id = userId;
  next();
};

export const getUsersByRole = CatchError(
  async (req: Request, res: Response, next: NextFunction) => {
    const { role } = req.params;

    const userRoles = ["admin", "investor", "reception", "consultant"];

    if (!userRoles.includes(role as UserRole)) {
      return res.status(400).json({
        status: "fail",
        message: "نقش کاربر معتبر نیست.",
      });
    }

    const users = await userService.getUsersByRole(role as UserRole);

    return res.status(200).json({
      status: "success",
      results: users.length,
      data: users,
    });
  },
);
