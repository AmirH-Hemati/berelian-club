import type { CheckUserDuplicatesInput } from "@repo/schema";
import {
  ContractModel,
  type ContractStatus,
} from "../../models/contract.model.js";
import UserModel, { type UserRole } from "../../models/user.model.js";
import { ApiFeatures } from "../../utils/ApiFeatures.js";
import { AppError } from "../../utils/AppError.js";
import type ContractService from "../contract/contract.service.js";
import type { PermissionService } from "../permission/permission.service.js";
import type { UserBankService } from "../bank/userBank.service.js";
import mongoose, { Types } from "mongoose";
import SmsCampaignModel from "../sms-campaigns/sms-campaign.model.js";
import SmsTemplateModel from "../sms-templates/sms-template.model.js";
import AppointmentModel from "../../models/appointment.model.js";
import SessionReportModel from "../../models/sessionReport.model.js";
import { ConversationModel } from "../../models/conversation.model.js";
import { MessageModel } from "../../models/message.model.js";
import UserFileModel from "../../models/userFile.model.js";
import UserBankModel from "../bank/userBank.model.js";
import NotificationModel from "../../models/notification.model.js";
import FollowUpModel from "../../models/followUp.model.js";
import RequestModel from "../../models/request.model.js";

type CreateUserInput = {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  nationalCode: string;
  email?: string;
  birthDate?: string;
  role?: "admin" | "investor" | "reception" | "consultant";

  permissions?: string[];

  contract?: {
    startDate: string;
    endDate: string;
    status: ContractStatus;
  };

  bank?: {
    iban: string;
    name: string;
    bankName: string;
    isTransferable: boolean;
  };
};

export type UpdateUserInput = Partial<
  Omit<CreateUserInput, "bank" | "contract" | "permissions">
> & {
  permissions?: string[];
  bank?: CreateUserInput["bank"];
  contract?: CreateUserInput["contract"];
};

export class UserService {
  constructor(
    private readonly permissionService: PermissionService,
    private readonly contractService: ContractService,
    private readonly userBankService: UserBankService,
  ) {}

  async createUser(data: CreateUserInput) {
    const { bank, contract, ...userData } = data;

    const permissionIds = await this.permissionService.validateAndGetIds(
      data.permissions ?? [],
    );
    if (
      data.role === "investor" &&
      (!bank || Object.keys(bank).length === 0 || !contract)
    ) {
      throw new AppError(
        "اطلاعات قرارداد و بانکی سرمایه‌گذار الزامی است.",
        400,
      );
    }

    const normalizedBank =
      bank && Object.keys(bank).length > 0
        ? {
            ...bank,
            iban: bank.iban?.replace(/\s/g, "").toUpperCase(),
            name: bank.name?.trim(),
            bankName: bank.bankName?.trim(),
          }
        : undefined;

    const session = await mongoose.startSession();

    try {
      const user = await session.withTransaction(async () => {
        const [createdUser] = await UserModel.create(
          [
            {
              ...userData,
              permissions: permissionIds,
            },
          ],
          { session },
        );

        if (!createdUser) {
          throw new AppError("ساخت کاربر با خطا مواجه شد.", 500);
        }

        if (createdUser.role === "investor") {
          await this.contractService.createContract(
            {
              ...contract!,
              user: createdUser._id,
            },
            session,
          );

          await this.userBankService.createUserBank(
            {
              ...normalizedBank!,
              user: createdUser._id,
            },
            session,
          );
        }

        return createdUser;
      });

      return user;
    } finally {
      await session.endSession();
    }
  }
  async updateUser(userId: string, data: UpdateUserInput) {
    const { bank, contract, permissions, ...userData } = data;

    const session = await mongoose.startSession();

    try {
      const updatedUser = await session.withTransaction(async () => {
        // 1. Find existing user
        const existingUser = await UserModel.findById(userId).session(session);

        if (!existingUser) {
          throw new AppError("کاربر موردنظر پیدا نشد.", 404);
        }

        // 2. Detect role changes
        const roleChanged =
          userData.role !== undefined && userData.role !== existingUser.role;

        const isLeavingInvestor =
          existingUser.role === "investor" &&
          userData.role !== undefined &&
          userData.role !== "investor";

        const targetRole = userData.role ?? existingUser.role;

        // 3. Validate permissions
        let permissionIds: Types.ObjectId[] | undefined;

        if (permissions !== undefined) {
          permissionIds =
            await this.permissionService.validateAndGetIds(permissions);
        } else if (roleChanged) {
          // Never keep previous role permissions
          permissionIds = [];
        }

        // 4. Prepare update data
        const updateData: Record<string, unknown> = {
          ...userData,
        };

        if (permissionIds !== undefined) {
          updateData.permissions = permissionIds;
        }

        // 5. Update user
        const user = await UserModel.findByIdAndUpdate(
          userId,
          {
            $set: updateData,
          },
          {
            new: true,
            runValidators: true,
            session,
          },
        );

        if (!user) {
          throw new AppError("آپدیت اطلاعات کاربر با خطا مواجه شد.", 500);
        }

        // 6. Remove investor-related data when leaving investor role
        if (isLeavingInvestor) {
          await Promise.all([
            this.contractService.deleteContractByUserId(
              user._id.toString(),
              session,
            ),

            this.userBankService.deleteUserBankByUserId(
              user._id.toString(),
              session,
            ),
          ]);
        }

        // 7. Normalize and update contract/bank only for investors
        if (targetRole === "investor") {
          const hasContractInfo =
            contract &&
            Object.values(contract).some(
              (value) =>
                value !== undefined &&
                value !== null &&
                (typeof value !== "string" || value.trim() !== ""),
            );

          if (hasContractInfo) {
            await this.contractService.updateOrCreateContract(
              user._id,
              contract,
              session,
            );
          }

          const hasBankInfo =
            bank &&
            Object.values(bank).some(
              (value) =>
                value !== undefined &&
                value !== null &&
                (typeof value !== "string" || value.trim() !== ""),
            );

          if (hasBankInfo) {
            const normalizedBank = {
              ...bank,
              iban: bank.iban?.replace(/\s/g, "").toUpperCase(),
              name: bank.name?.trim(),
              bankName: bank.bankName?.trim(),
            };

            await this.userBankService.updateOrCreateUserBank(
              user._id,
              normalizedBank,
              session,
            );
          }
        }

        return user;
      });

      if (!updatedUser) {
        throw new AppError("آپدیت اطلاعات کاربر با خطا مواجه شد.", 500);
      }

      return updatedUser;
    } finally {
      await session.endSession();
    }
  }

  async getUser(id: string) {
    const user = await UserModel.findById(id)
      .populate({
        path: "contract",
        select: "startDate endDate status",
      })
      .populate("bank");

    if (!user) {
      throw new AppError("کاربر موردنظر پیدا نشد", 404);
    }

    return user;
  }

  async getUsers(query: Record<string, unknown>) {
    const features = new ApiFeatures(UserModel.find(), query)
      .filter()
      .search()
      .sort()
      .fields();

    const { total, limit, page, totalPages } = await features.pagination();

    const users = await features.query
      .populate({
        path: "contract",
        select: "startDate endDate status",
      })
      .populate("bank");
    return {
      users,
      pagination: {
        totalPages,
        total,
        limit,
        page,
      },
    };
  }

  async checkDuplicates(data: CheckUserDuplicatesInput) {
    const { phoneNumber, nationalCode, email, excludeUserId } = data;

    const conditions = [];

    if (phoneNumber) {
      conditions.push({ phoneNumber });
    }

    if (nationalCode) {
      conditions.push({ nationalCode });
    }

    if (email) {
      conditions.push({ email });
    }

    const filter: Record<string, unknown> = {
      $or: conditions,
    };

    if (excludeUserId) {
      filter._id = {
        $ne: excludeUserId,
      };
    }

    const users = await UserModel.find(filter)
      .select("phoneNumber nationalCode email")
      .lean();

    return {
      phoneNumber: data.phoneNumber
        ? users.some((user) => user.phoneNumber === data.phoneNumber)
        : false,

      nationalCode: data.nationalCode
        ? users.some((user) => user.nationalCode === data.nationalCode)
        : false,

      email: data.email
        ? users.some((user) => user.email === data.email)
        : false,
    };
  }

  async getContractDaysRemaining(userId: string) {
    const user = await UserModel.findById(userId).populate(
      "contract",
      "contractDaysRemaining",
    );

    return user?.contract?.contractDaysRemaining ?? 0;
  }

  async getUsersByRole(role: UserRole | "all") {
    return UserModel.find(role === "all" ? {} : { role }).select(
      "_id firstName lastName phoneNumber role",
    );
  }

  async countUsersByRole(role: UserRole) {
    return UserModel.countDocuments({ role });
  }

  async deleteUser(id: string) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError("شناسه کاربر نامعتبر است", 400);
    }

    const userId = new mongoose.Types.ObjectId(id);

    return await mongoose.connection.transaction(async (session) => {
      // 1. بررسی وجود کاربر
      const user = await UserModel.findById(userId)
        .select("_id")
        .session(session);

      if (!user) {
        throw new AppError("کاربر مورد نظر یافت نشد", 404);
      }

      // 2. بررسی وابستگی‌های پیامکی
      const hasCampaign = await SmsCampaignModel.exists({
        createdBy: userId,
      }).session(session);

      const hasTemplate = await SmsTemplateModel.exists({
        createdBy: userId,
      }).session(session);

      if (hasCampaign || hasTemplate) {
        throw new AppError(
          "این کاربر دارای سوابق کمپین یا قالب پیامکی است و امکان حذف آن وجود ندارد",
          409,
        );
      }

      // 3. پیدا کردن درخواست‌های سرمایه‌گذار
      const requests = await RequestModel.find({
        investor: userId,
      })
        .select("_id")
        .session(session)
        .lean();

      const requestIds = requests.map((item) => item._id);

      // 4. پیدا کردن Appointmentهای مرتبط
      const appointments = await AppointmentModel.find({
        $or: [{ investor: userId }, { consultant: userId }],
      })
        .select("_id")
        .session(session)
        .lean();

      const appointmentIds = appointments.map((item) => item._id);

      // 5. پیدا کردن SessionReportهای مرتبط
      const sessionReports = await SessionReportModel.find({
        $or: [
          { user: userId },
          { consultant: userId },
          { appointment: { $in: appointmentIds } },
        ],
      })
        .select("_id")
        .session(session)
        .lean();

      const sessionReportIds = sessionReports.map((item) => item._id);

      // 6. پیدا کردن Conversationهای مرتبط
      const conversations = await ConversationModel.find({
        $or: [{ participants: userId }, { request: { $in: requestIds } }],
      })
        .select("_id")
        .session(session)
        .lean();

      const conversationIds = conversations.map((item) => item._id);

      // 7. پیدا کردن Messageهای مرتبط
      const messages = await MessageModel.find({
        $or: [
          { sender: userId },
          { receiver: userId },
          { conversation: { $in: conversationIds } },
        ],
      })
        .select("_id")
        .session(session)
        .lean();

      const messageIds = messages.map((item) => item._id);

      // 8. حذف FollowUpها
      await FollowUpModel.deleteMany(
        {
          $or: [
            { consultant: userId },
            { sessionReport: { $in: sessionReportIds } },
          ],
        },
        { session },
      );

      // 9. حذف SessionReportها
      await SessionReportModel.deleteMany(
        {
          _id: { $in: sessionReportIds },
        },
        { session },
      );

      // 10. حذف Appointmentها
      await AppointmentModel.deleteMany(
        {
          _id: { $in: appointmentIds },
        },
        { session },
      );

      // 11. اصلاح ارجاعات اختیاری Appointment
      await AppointmentModel.updateMany(
        { cancelledBy: userId },
        { $set: { cancelledBy: null } },
        { session },
      );

      await AppointmentModel.updateMany(
        { rescheduledBy: userId },
        { $set: { rescheduledBy: null } },
        { session },
      );

      // 12. اصلاح lastMessage در گفتگوهای باقی‌مانده
      await ConversationModel.updateMany(
        {
          lastMessage: { $in: messageIds },
        },
        {
          $set: { lastMessage: null },
        },
        { session },
      );

      // 13. حذف Messageها
      await MessageModel.deleteMany(
        {
          _id: { $in: messageIds },
        },
        { session },
      );

      // 14. حذف Conversationها
      await ConversationModel.deleteMany(
        {
          _id: { $in: conversationIds },
        },
        { session },
      );

      // 15. حذف Requestهای سرمایه‌گذار
      await RequestModel.deleteMany(
        {
          _id: { $in: requestIds },
        },
        { session },
      );

      // 16. اصلاح assignedTo درخواست‌های باقی‌مانده
      await RequestModel.updateMany(
        { assignedTo: userId },
        {
          $set: {
            assignedTo: null,
            assignedAt: null,
          },
        },
        { session },
      );

      // 17. اصلاح cancelledBy درخواست‌ها
      await RequestModel.updateMany(
        { cancelledBy: userId },
        {
          $set: { cancelledBy: null },
        },
        { session },
      );

      // 18. حذف Contractها
      await ContractModel.deleteMany({ user: userId }, { session });

      // 19. حذف UserFileها
      await UserFileModel.deleteMany(
        {
          $or: [{ user: userId }, { sentBy: userId }],
        },
        { session },
      );

      // 20. حذف اطلاعات بانکی
      await UserBankModel.deleteMany({ user: userId }, { session });

      // 21. حذف Notificationها
      await NotificationModel.deleteMany({ user: userId }, { session });

      // 22. اصلاح updatedBy قالب‌های پیامکی
      await SmsTemplateModel.updateMany(
        { updatedBy: userId },
        { $unset: { updatedBy: 1 } },
        { session },
      );

      // 23. حذف خود کاربر
      const deletedUser = await UserModel.findByIdAndDelete(userId, {
        session,
      }).select("_id");

      if (!deletedUser) {
        throw new AppError("حذف کاربر انجام نشد", 500);
      }

      return {
        _id: deletedUser._id,
      };
    });
  }
}
