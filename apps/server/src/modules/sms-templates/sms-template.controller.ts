import type { Request, Response } from "express";
import CatchError from "../../utils/catchAsync.js";
import type { UserDocument } from "../../models/user.model.js";
import { smsTemplateService } from "../../container/index.js";
import { smsTemplateVariables } from "./sms-template.variables.js";

export const createTemplate = CatchError(
  async (req: Request, res: Response) => {
    const adminId = (req.user as UserDocument)._id.toString();

    const template = await smsTemplateService.createSmsTemplate(
      req.body,
      adminId,
    );

    res.status(201).json({
      status: "success",
      message: "قالب پیامکی با موفقیت ایجاد شد",
      data: template,
    });
  },
);

export const getAllTemplates = CatchError(
  async (req: Request, res: Response) => {
    const result = await smsTemplateService.getAllSmsTemplates(
      req.query as Record<string, unknown>,
    );

    res.status(200).json({
      status: "success",
      results: result.templates.length,
      data: result.templates,
      pagination: result.pagination,
    });
  },
);

export const getSmsTemplateVariables = CatchError(async (req, res) => {
  res.status(200).json({
    status: "success",
    results: smsTemplateVariables.length,
    data: smsTemplateVariables,
  });
});

export const getTemplate = CatchError(async (req: Request, res: Response) => {
  const template = await smsTemplateService.getSmsTemplateById(
    req.params.id as string,
  );

  res.status(200).json({
    status: "success",
    data: template,
  });
});

export const updateTemplate = CatchError(
  async (req: Request, res: Response) => {
    const adminId = (req.user as UserDocument)._id.toString();

    const template = await smsTemplateService.updateSmsTemplate(
      req.params.id as string,
      req.body,
      adminId,
    );

    res.status(200).json({
      status: "success",
      message: "قالب پیامکی با موفقیت ویرایش شد",
      data: template,
    });
  },
);

export const deleteTemplate = CatchError(
  async (req: Request, res: Response) => {
    const adminId = (req.user as UserDocument)._id.toString();

    await smsTemplateService.deleteSmsTemplate(
      req.params.id as string,
      adminId,
    );

    res.status(200).json({
      status: "success",
      message: "قالب پیامکی با موفقیت حذف شد",
    });
  },
);
