import type { NextFunction, Request, Response } from "express";
import RequestModel, {
  type RequestDocument,
} from "../../models/request.model.js";
import type { UserDocument } from "../../models/user.model.js";
import { getAll, getOne, updateOne } from "../../controllers/handlerFactory.js";
import { requestService } from "../../container/index.js";
import CatchError from "../../utils/catchAsync.js";

export const REQUEST_TYPE_LABELS = {
  renew_contract: "تمدید قرارداد",
  increase_capital: "افزایش سرمایه",
  decrease_capital: "کاهش سرمایه",
  cancel_contract: "لغو قرارداد",
} as const;

export const setRequestUserId = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!req.body.user) req.body.user = req.user?._id;
  next();
};

export const setUserIdToParams = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!req.params.id) req.params.id = (req.user as UserDocument)._id.toString();
  next();
};

export const approveRequest = CatchError(async (req, res) => {
  const receptionId = (req.user as UserDocument)._id.toString();

  const result = await requestService.approveRequest(
    req.params.id as string,
    receptionId,
  );

  return res.status(200).json({
    status: "success",
    message: "درخواست با موفقیت تایید شد و چت فعال گردید",
    data: result,
  });
});

export const completeRequest = CatchError(async (req, res) => {
  const result = await requestService.completeRequest(req.params.id as string);

  return res.status(200).json({
    status: "success",
    message: "درخواست با موفقیت تکمیل شد و مکالمه بسته گردید",
    data: result,
  });
});

export const rejectRequest = CatchError(async (req, res) => {
  const adminId = (req.user as UserDocument)._id;

  const request = await requestService.rejectRequest(
    req.params.id as string,
    req.body.reason,
    adminId,
  );

  return res.status(200).json({
    status: "success",
    message: "درخواست با موفقیت کنسل شد",
    data: request,
  });
});

export const getUserRequests = CatchError(async (req, res) => {
  const userId = (req.user as UserDocument)._id.toString();

  const result = await requestService.getUserRequests(userId, req.query);

  return res.status(200).json({
    status: "success",
    data: result.requests,
    pagination: result.pagination,
  });
});

export const getMyActiveRequests = CatchError(async (req, res) => {
  const userId = (req.user as UserDocument)._id.toString();

  const result = await requestService.getMyActiveRequests(userId, req.query);

  return res.status(200).json({
    status: "success",
    data: result.requests,
    pagination: result.pagination,
  });
});

export const getUserRequestsByParams = CatchError(async (req, res) => {
  const userId = req.params.id as string;

  const result = await requestService.getUserRequests(userId, req.query);

  return res.status(200).json({
    status: "success",
    data: result.requests,
    pagination: result.pagination,
  });
});

export const getTodayRequests = CatchError(async (req, res) => {
  const requests = await requestService.getTodayRequests();

  return res.status(200).json({
    status: "success",
    data: requests,
  });
});

export const deleteRequest = CatchError(async (req, res, next) => {
  const request = res.locals.authorizedResource as RequestDocument;

  await requestService.deleteRequest(request);

  res.status(204).json({
    status: "success",
    data: null,
  });
});

export const createRequest = CatchError(async (req: Request, res: Response) => {
  const userId = (req.user as UserDocument)._id.toString();

  const request = await requestService.createRequest(userId, req.body);

  return res.status(201).json({
    status: "success",
    message: "درخواست شما با موفقیت ثبت شد",
    data: request,
  });
});
export const getRequests = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await requestService.getRequests(req.query);

    return res.status(200).json({
      status: "success",
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const getRequest = getOne<RequestDocument>(RequestModel);

export const updateRequest = updateOne<RequestDocument>(RequestModel);
