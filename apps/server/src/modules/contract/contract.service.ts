import mongoose, { Types } from "mongoose";
import { randomUUID } from "node:crypto";
import type { ClientSession } from "mongoose";

import { AppError } from "../../utils/AppError.js";
import { ApiFeatures } from "../../utils/ApiFeatures.js";

import {
  ContractModel,
  type ContractStatus,
} from "../../models/contract.model.js";

import { SmsRecipientLogModel } from "../../models/sms-recipient-log.model.js";
import SmsOutboxModel from "../../models/sms-outbox.model.js";
import SmsTemplateModel from "../../modules/sms-templates/sms-template.model.js";

import type { UserDocument } from "../../models/user.model.js";
import type {
  SmsJobData,
  SmsRecipient,
  SmsTemplateSnapshot,
} from "../../infrastructure/sms/sms.types.js";

type ContractInput = {
  user: Types.ObjectId;
  startDate: string;
  endDate: string;
  status: ContractStatus;
};

type ContractUpdateInput = Partial<ContractInput>;

type RecipientType = "member" | "extra";

interface ContractReminderInput {
  contractId: string;
  userId: string;
  recipientName: string;
  phoneNumber: string;
  recipientType: RecipientType;
  templateId: string | null;
  message: string;
}

type ContractExpiryFilter =
  "all" | "today" | "next7days" | "next30days" | "expired";

const REMINDER_TYPE = "contract_manual" as const;

function normalizePhone(phone: string): string {
  return phone
    .trim()
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/[\s-]/g, "");
}

function isValidPhone(phone: string): boolean {
  return /^(?:09\d{9}|\+989\d{9}|00989\d{9})$/.test(normalizePhone(phone));
}

function validateReminderInput(
  input: unknown,
): asserts input is ContractReminderInput[] {
  if (!Array.isArray(input) || input.length === 0) {
    throw new AppError("حداقل یک گیرنده برای ارسال پیامک لازم است.", 400);
  }

  for (const [index, item] of input.entries()) {
    if (
      !mongoose.isValidObjectId(item?.contractId) ||
      !mongoose.isValidObjectId(item?.userId)
    ) {
      throw new AppError(
        `شناسه قرارداد یا کاربر در ردیف ${index + 1} معتبر نیست.`,
        400,
      );
    }

    if (!["member", "extra"].includes(item?.recipientType)) {
      throw new AppError(`نوع گیرنده در ردیف ${index + 1} معتبر نیست.`, 400);
    }

    if (!isValidPhone(item?.phoneNumber ?? "")) {
      throw new AppError(`شماره موبایل در ردیف ${index + 1} معتبر نیست.`, 400);
    }

    if (
      item?.templateId !== null &&
      !mongoose.isValidObjectId(item?.templateId)
    ) {
      throw new AppError(`شناسه قالب در ردیف ${index + 1} معتبر نیست.`, 400);
    }

    if (item?.templateId === null && !item?.message?.trim()) {
      throw new AppError(`متن پیامک در ردیف ${index + 1} خالی است.`, 400);
    }
  }
}

class ContractService {
  private getTehranDateKey(date: Date): string {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Tehran",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
  }

  // =========================
  // Add Calendar Days
  // =========================

  private addDays(dateKey: string, days: number): string {
    const [year, month, day] = dateKey.split("-").map(Number);

    if (
      year === undefined ||
      month === undefined ||
      day === undefined ||
      ![year, month, day].every(Number.isInteger)
    ) {
      throw new Error("فرمت تاریخ نامعتبر است");
    }

    const date = new Date(Date.UTC(year, month - 1, day + days));

    return date.toISOString().slice(0, 10);
  }
  // =========================
  // Contract Expiry Filter
  // =========================

  private getExpiryFilter(expiry: ContractExpiryFilter) {
    const today = this.getTehranDateKey(new Date());

    switch (expiry) {
      case "today":
        return {
          endDate: today,
        };

      case "next7days":
        return {
          endDate: {
            $gte: today,
            $lt: this.addDays(today, 7),
          },
        };

      case "next30days":
        return {
          endDate: {
            $gte: today,
            $lt: this.addDays(today, 30),
          },
        };

      case "expired":
        return {
          endDate: {
            $lt: today,
          },
        };

      case "all":
      default:
        return {};
    }
  }

  private validateDates(startDate: Date | string, endDate: Date | string) {
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      throw new AppError("تاریخ قرارداد معتبر نیست", 400);
    }

    if (end <= start) {
      throw new AppError(
        "تاریخ پایان قرارداد باید بعد از تاریخ شروع باشد",
        400,
      );
    }
  }

  async createContract(data: ContractInput, session?: mongoose.ClientSession) {
    if (!mongoose.isValidObjectId(data.user)) {
      throw new AppError("شناسه کاربر معتبر نیست", 400);
    }

    this.validateDates(data.startDate, data.endDate);

    const [contract] = await ContractModel.create([data], { session });

    return contract;
  }

  async updateOrCreateContract(
    userId: mongoose.Types.ObjectId,
    data: Partial<Omit<ContractInput, "user">>,
    session: mongoose.ClientSession,
  ) {
    const existingContract = await ContractModel.findOne({
      user: userId,
    }).session(session);

    const contractData = {
      ...data,
      user: userId,
    };

    if (existingContract) {
      const updatedData = {
        ...existingContract.toObject(),
        ...contractData,
      };

      this.validateDates(updatedData.startDate, updatedData.endDate);

      return ContractModel.findOneAndUpdate(
        { _id: existingContract._id },
        { $set: contractData },
        {
          new: true,
          runValidators: true,
          session,
        },
      );
    }

    if (!data.startDate || !data.endDate) {
      throw new AppError(
        "تاریخ شروع و پایان قرارداد برای ایجاد قرارداد الزامی است.",
        400,
      );
    }

    return this.createContract(contractData as ContractInput, session);
  }

  async getAllContracts(role: string, query: Record<string, any>) {
    const { expiry = "all", ...restQuery } = query;

    const expiryFilter = this.getExpiryFilter(expiry);

    const features = new ApiFeatures(
      ContractModel.find(expiryFilter).populate({
        path: "user",
        select: "firstName lastName phoneNumber isActive",
      }),
      restQuery,
    )
      .filter()
      .search()
      .sort()
      .fields();

    const { total, limit, page, totalPages } = await features.pagination();

    const contracts = await features.query;

    return {
      contracts,
      pagination: {
        total,
        limit,
        page,
        totalPages,
      },
    };
  }

  async getContractById(contractId: string, userId: string, role: string) {
    const contract = await ContractModel.findById(contractId);

    if (!contract) {
      throw new AppError("قرارداد پیدا نشد", 404);
    }

    return contract;
  }

  async updateContract(
    contractId: string,
    data: ContractUpdateInput,
    role: string,
  ) {
    const contract = await ContractModel.findById(contractId);

    if (!contract) {
      throw new AppError("قرارداد پیدا نشد", 404);
    }

    const startDate = data.startDate ?? contract.startDate;
    const endDate = data.endDate ?? contract.endDate;

    this.validateDates(startDate, endDate);

    Object.assign(contract, data);

    await contract.save();

    return contract;
  }

  async deleteContractByUserId(userId: string, session: ClientSession) {
    return ContractModel.deleteMany({
      user: userId,
    }).session(session);
  }

  async deleteContract(contractId: string, role: string) {
    const contract = await ContractModel.findByIdAndDelete(contractId);

    if (!contract) {
      throw new AppError("قرارداد پیدا نشد", 404);
    }

    return contract;
  }

  async sendContractReminder(input: unknown) {
    validateReminderInput(input);

    const contractIds = [...new Set(input.map((item) => item.contractId))];

    const templateIds = [
      ...new Set(
        input
          .map((item) => item.templateId)
          .filter((id): id is string => Boolean(id)),
      ),
    ];

    // دریافت قراردادها و کاربران مربوط به آن‌ها
    const contracts = await ContractModel.find({
      _id: { $in: contractIds },
    })
      .populate<{
        user: UserDocument;
      }>("user", "firstName lastName phoneNumber isActive")
      .select("_id user")
      .lean();

    const contractMap = new Map(
      contracts.map((contract) => [contract._id.toString(), contract]),
    );

    // دریافت قالب‌های فعال
    const templates = templateIds.length
      ? await SmsTemplateModel.find({
          _id: { $in: templateIds },
          isActive: true,
        })
          .select("_id content isActive")
          .lean()
      : [];

    const templateMap = new Map(
      templates.map((template) => [template._id.toString(), template]),
    );

    // آماده‌سازی یک Log و یک Outbox مستقل برای هر گیرنده
    const preparedMessages = input.map((item, index) => {
      const contract = contractMap.get(item.contractId);

      if (!contract) {
        throw new AppError(`قرارداد ردیف ${index + 1} پیدا نشد.`, 404);
      }

      const user = contract.user;

      if (!user || user._id.toString() !== item.userId) {
        throw new AppError(
          `کاربر انتخاب‌شده متعلق به قرارداد ردیف ${index + 1} نیست.`,
          400,
        );
      }

      if (!user.isActive) {
        throw new AppError(`کاربر قرارداد ردیف ${index + 1} غیرفعال است.`, 400);
      }

      // اطلاعات صاحب قرارداد
      const userId = new mongoose.Types.ObjectId(user._id.toString());

      const contractId = contract._id.toString();

      // تعیین گیرنده واقعی پیامک
      const recipient: SmsRecipient = {
        recipientType: item.recipientType,

        recipientName:
          item.recipientType === "member"
            ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim()
            : item.recipientName.trim(),

        phoneNumber:
          item.recipientType === "member"
            ? normalizePhone(user.phoneNumber ?? "")
            : normalizePhone(item.phoneNumber),
      };

      if (!isValidPhone(recipient.phoneNumber)) {
        throw new AppError(
          `شماره موبایل گیرنده ردیف ${index + 1} معتبر نیست.`,
          400,
        );
      }

      if (!recipient.recipientName) {
        throw new AppError(`نام گیرنده ردیف ${index + 1} خالی است.`, 400);
      }

      // تعیین متن خام پیامک
      let message = item.message;
      let templateId: string | null = null;

      if (item.templateId) {
        const template = templateMap.get(item.templateId);

        if (!template) {
          throw new AppError(
            `قالب پیامک ردیف ${index + 1} پیدا نشد یا غیرفعال است.`,
            400,
          );
        }

        message = template.content;
        templateId = template._id.toString();
      }

      if (!message?.trim()) {
        throw new AppError(`متن پیامک گیرنده ردیف ${index + 1} خالی است.`, 400);
      }

      // شناسه مستقل برای هر پیامک
      const localId = ["contract-reminder", randomUUID(), index].join("-");

      // ذخیره متن خام قالب؛ رندر در Worker
      const templateSnapshot: SmsTemplateSnapshot = {
        templateId,
        content: message,
      };

      // اطلاعات کامل Job
      const jobData: SmsJobData = {
        source: "reminder",
        reminderType: REMINDER_TYPE,

        // کاربر مرجع برای دریافت متغیرها
        recipientId: userId.toString(),
        userId: userId.toString(),

        contractId,

        // گیرنده واقعی پیامک
        recipient,

        templateSnapshot,

        deduplicationKey: localId,
        localId,
      };

      return {
        log: {
          source: "reminder" as const,
          reminderType: REMINDER_TYPE,

          userId,

          phoneNumber: recipient.phoneNumber,

          localId,
          status: "queued" as const,
        },

        outbox: {
          eventType: "sms.send" as const,
          source: "reminder" as const,

          recipientId: userId,

          localId,
          payload: jobData,

          status: "pending" as const,
          attempts: 0,
          nextAttemptAt: new Date(),
        },
      };
    });

    // ثبت اتمیک Log و Outbox
    const session = await mongoose.startSession();

    try {
      await session.withTransaction(
        async () => {
          await SmsRecipientLogModel.insertMany(
            preparedMessages.map((item) => item.log),
            {
              session,
              ordered: true,
            },
          );

          await SmsOutboxModel.insertMany(
            preparedMessages.map((item) => item.outbox),
            {
              session,
              ordered: true,
            },
          );
        },
        {
          readPreference: "primary",
          readConcern: {
            level: "snapshot",
          },
          writeConcern: {
            w: "majority",
          },
        },
      );
    } finally {
      await session.endSession();
    }

    return {
      queued: preparedMessages.length,
      failed: 0,
      message: "پیامک‌ها در صف ارسال قرار گرفتند.",
    };
  }
}

export default ContractService;
