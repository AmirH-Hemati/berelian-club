import mongoose from "mongoose";
import type {
  CreateSmsTemplateInput,
  UpdateSmsTemplateInput,
} from "./sms-template.types.js";
import { AppError } from "../../utils/AppError.js";
import SmsTemplateModel from "./sms-template.model.js";
import { ApiFeatures } from "../../utils/ApiFeatures.js";
import UserModel from "../../models/user.model.js";

function extractTemplateVariables(content: string): string[] {
  const matches = content.matchAll(/{{\s*([a-zA-Z][a-zA-Z0-9_]*)\s*}}/g);

  return [...new Set([...matches].map((match) => match[1]))] as string[];
}

export class SmsTemplateService {
  async createSmsTemplate(data: CreateSmsTemplateInput, adminId: string) {
    try {
      const template = await SmsTemplateModel.create({
        ...data,
        variables: extractTemplateVariables(data.content),
        createdBy: adminId,
      });

      return template;
    } catch (error: any) {
      if (error.code === 11000) {
        throw new AppError("قالبی با این نام قبلاً ثبت شده است", 409);
      }

      throw error;
    }
  }

  async getAllSmsTemplates(query: Record<string, unknown>) {
    const features = new ApiFeatures(
      SmsTemplateModel.find({
        isDeleted: false,
      }),
      query,
    )
      .filter()
      .search()
      .sort()
      .fields();

    const { total, limit, page, totalPages } = await features.pagination();

    const templates = await features.query
      .select("-isDeleted")
      .populate("createdBy", "firstName lastName")
      .populate("updatedBy", "firstName lastName");

    return {
      templates,
      pagination: {
        totalPages,
        total,
        limit,
        page,
      },
    };
  }

  async getSmsTemplateById(id: string) {
    const template = await SmsTemplateModel.findOne({
      _id: id,
      isDeleted: false,
    })
      .select("-isDeleted")
      .populate("createdBy", "firstName lastName")
      .populate("updatedBy", "firstName lastName");

    if (!template) {
      throw new AppError("قالب پیامکی مورد نظر پیدا نشد", 404);
    }

    return template;
  }

  async updateSmsTemplate(
    id: string,
    data: UpdateSmsTemplateInput,
    adminId: string,
  ) {
    const template = await SmsTemplateModel.findOne({
      _id: id,
      isDeleted: false,
    });

    if (!template) {
      throw new AppError("قالب پیامکی مورد نظر پیدا نشد", 404);
    }

    if (data.name !== undefined) {
      template.name = data.name;
    }

    if (data.description !== undefined) {
      template.description = data.description;
    }

    if (data.content !== undefined) {
      template.content = data.content;
      template.variables = extractTemplateVariables(data.content);
    }

    if (data.isActive !== undefined) {
      template.isActive = data.isActive;
    }

    template.updatedBy = new mongoose.Types.ObjectId(adminId);

    try {
      await template.save();

      return template;
    } catch (error: any) {
      if (error.code === 11000) {
        throw new AppError("قالبی با این نام قبلاً ثبت شده است", 409);
      }

      throw error;
    }
  }
  async toggleSmsTemplateActive(id: string, adminId: string) {
    const template = await SmsTemplateModel.findOneAndUpdate(
      {
        _id: id,
      },
      [
        {
          $set: {
            isActive: { $not: ["$isActive"] },
            updatedBy: new mongoose.Types.ObjectId(adminId),
          },
        },
      ],
      {
        new: true,
      },
    );

    if (!template) {
      throw new AppError("قالب پیامکی مورد نظر پیدا نشد", 404);
    }

    return template;
  }

  async deleteSmsTemplate(id: string) {
    const template = await SmsTemplateModel.findOneAndDelete({
      _id: id,
    });

    if (!template) {
      throw new AppError("قالب پیامکی مورد نظر پیدا نشد", 404);
    }

    return template;
  }

  async getUserVariables(userId: string) {
    const user = await UserModel.findById(userId).populate("contract").lean();

    if (!user) {
      throw new Error(`کاربر موردنظر با شناسه ${userId} پیدا نشد.`);
    }

    if (!user.isActive) {
      throw new Error(
        `ارسال پیامک انجام نشد؛ حساب کاربری این مخاطب غیرفعال است.`,
      );
    }

    if (!user.phoneNumber) {
      throw new Error(
        `ارسال پیامک انجام نشد؛ شماره تلفن همراه این مخاطب ثبت نشده است.`,
      );
    }

    const contract = user.contract;

    return {
      firstName: user.firstName ?? "",
      lastName: user.lastName ?? "",
      fullName: `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim(),
      phoneNumber: user.phoneNumber ?? "",
      birthDate: user.birthDate
        ? new Date(user.birthDate).toLocaleDateString("fa-IR")
        : "",
      contractStartDate: contract?.startDate
        ? new Date(contract.startDate).toLocaleDateString("fa-IR")
        : "",
      contractEndDate: contract?.endDate
        ? new Date(contract.endDate).toLocaleDateString("fa-IR")
        : "",
    };
  }
}
