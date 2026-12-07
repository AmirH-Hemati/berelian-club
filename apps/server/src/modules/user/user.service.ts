import type { CheckUserDuplicatesInput } from "@repo/schema";
import type { ContractStatus } from "../../models/contract.model.js";
import UserModel, { type UserRole } from "../../models/user.model.js";
import { ApiFeatures } from "../../utils/ApiFeatures.js";
import { AppError } from "../../utils/AppError.js";
import type ContractService from "../contract/contract.service.js";
import type { PermissionService } from "../permission/permission.service.js";
import type { UserBankService } from "../bank/userBank.service.js";
import mongoose, { Types } from "mongoose";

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
}
