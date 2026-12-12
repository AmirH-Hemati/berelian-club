import type { NextFunction, Request, Response } from "express";
import { z } from "zod";

import { AppError } from "../utils/AppError.js";
import { logger } from "../config/logger.js";

const handleDuplicateFieldsDb = (err: any) => {
  const value = err.errmsg?.match(/(["'])(\\?.)*?\1/)?.[0] || "";

  return new AppError(`فیلد انتخاب شده تکراری است ${value}`, 400);
};

function handleJWTError(err: Error) {
  return new AppError(
    `توکن نامعتبر است: ${err.message}، دوباره وارد شوید`,
    401,
  );
}

function handleJWTExpiredError(err: Error) {
  return new AppError(
    `توکن منقضی شده است: ${err.message}، دوباره وارد شوید`,
    401,
  );
}

// Development Error Response

const sendErrorDev = (res: Response, err: any) => {
  if (err instanceof z.ZodError) {
    const errors = err.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }));

    return res.status(400).json({
      message: "خطا در اعتبارسنجی داده‌ها",
      status: "fail",
      errors,
    });
  }

  return res.status(err.statusCode).json({
    message: err.message,
    status: err.status,
    stack: err.stack,
    err,
  });
};

// Production Error Response

const sendErrorProd = (err: any, res: Response) => {
  if (err instanceof z.ZodError) {
    const errors = err.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }));

    return res.status(400).json({
      message: "خطا در اعتبارسنجی داده‌ها",
      status: "fail",
      errors,
    });
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      message: err.message,
      status: err.status,
    });
  }

  return res.status(500).json({
    status: "error",
    message: "یک خطای غیر منتظره رخ داد",
  });
};

// Central Error Controller

export const errorController = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (err.code === 11000) {
    err = handleDuplicateFieldsDb(err);
  }

  if (err.name === "JsonWebTokenError") {
    err = handleJWTError(err);
  }

  if (err.name === "TokenExpiredError") {
    err = handleJWTExpiredError(err);
  }

  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  const requestId = req.id;

  const logContext = {
    requestId,
    method: req.method,
    url: req.originalUrl,
    statusCode: err.statusCode,
    userId: (req as any).user?._id?.toString(),
  };

  // 4. ثبت خطاها
  if (err instanceof z.ZodError) {
    logger.debug(
      {
        ...logContext,
        issues: err.issues,
      },
      "Request validation failed",
    );
  } else if (err.statusCode >= 500) {
    logger.error(
      {
        ...logContext,
        err,
      },
      "Internal server error",
    );
  } else if (err.statusCode === 401 || err.statusCode === 403) {
    logger.warn(logContext, "Authentication or authorization failed");
  }

  // 5. ارسال پاسخ متناسب با محیط
  if (process.env.APP_ENV === "development") {
    return sendErrorDev(res, err);
  }

  return sendErrorProd(err, res);
};
