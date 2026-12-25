import mongoose, { Types } from "mongoose";
import UserFileModel from "../../models/userFile.model.js";
import { ApiFeatures } from "../../utils/ApiFeatures.js";
import { AppError } from "../../utils/AppError.js";
import type { FileService } from "../file/file.service.js";
import type { NotificationService } from "../notification/notification.service.js";
import UserModel from "../../models/user.model.js";

type SendFileToUserInput = {
  userId: string;
  fileId: string;
  sentBy: Types.ObjectId;
};

type SendFileToRoleInput = {
  fileId: string;
  sentBy: Types.ObjectId;
  targetRole: "investor";
};
interface SendFileToUsersInput {
  fileId: string;
  userIds: string[];
  sentBy: string;
}

export class UserFileService {
  constructor(
    private readonly fileService: FileService,
    private readonly notificationService: NotificationService,
  ) {}
  async sendFileToUser(data: SendFileToUserInput) {
    const file = await this.fileService.getFileById(data.fileId);

    const userFile = await UserFileModel.create({
      user: data.userId,
      file: file._id,
      sentBy: data.sentBy,
    });

    await this.notificationService.enqueue({
      userId: data.userId,
      title: "فایل جدید برای شما ارسال شد",
      message: `فایل «${file.originalName}» برای شما ارسال شد.`,
      type: "file_received",
      link: "/learning",
      deduplicationKey: `file-received-${userFile._id}`,
    });

    return userFile;
  }

  async sendFileToUsers(data: SendFileToUsersInput) {
    const { fileId, userIds, sentBy } = data;

    // Remove duplicate IDs
    const uniqueUserIds: string[] = [
      ...new Set(userIds.map((id) => id.toLowerCase())),
    ];

    // Check file existence
    const file = await this.fileService.getFileById(fileId);

    // Check whether all users exist
    const users = await UserModel.find({
      _id: { $in: uniqueUserIds },
    })
      .select("_id role")
      .lean();

    if (users.length !== uniqueUserIds.length) {
      throw new AppError("یک یا چند کاربر یافت نشدند", 404);
    }

    // Save file assignments
    const userFiles = await UserFileModel.insertMany(
      uniqueUserIds.map((userId) => ({
        user: userId,
        file: file._id,
        sentBy,
      })),
    );

    // Enqueue notifications
    await Promise.all(
      userFiles.map((userFile) =>
        this.notificationService.enqueue({
          userId: userFile.user,
          title: "فایل جدید برای شما ارسال شد",
          message: `فایل «${file.originalName}» برای شما ارسال شد.`,
          type: "file_received",
          link: "/learning",
          deduplicationKey: `file-received-${userFile._id}`,
        }),
      ),
    );

    return {
      file: file.originalName,
      count: userFiles.length,
      userIds: uniqueUserIds,
    };
  }
  async sendFileToRole(data: SendFileToRoleInput) {
    const file = await this.fileService.getFileById(data.fileId);

    await UserFileModel.create({
      file: file._id,
      sentBy: data.sentBy,
      targetRole: data.targetRole,
    });

    return file;
  }

  async getUserFiles(
    userId: Types.ObjectId,
    role: string,
    query: Record<string, unknown>,
  ) {
    const features = new ApiFeatures(
      UserFileModel.find({
        $or: [
          { user: userId },

          {
            targetRole: role === "investor" ? "investor" : null,
          },
        ],
      }),
      query,
    )
      .filter()
      .search()
      .sort()
      .fields();

    const { total, limit, page, totalPages } = await features.pagination();

    const userFiles = await features.query;

    return {
      userFiles,

      pagination: {
        total,
        limit,
        page,
        totalPages,
      },
    };
  }

  async getDownloadData(userId: Types.ObjectId, role: string, fileId: string) {
    if (!mongoose.isValidObjectId(fileId)) {
      throw new AppError("شناسه فایل نامعتبر است", 400);
    }

    const accessConditions: (
      { user: Types.ObjectId } | { targetRole: "investor" }
    )[] = [{ user: userId }];

    if (role === "investor") {
      accessConditions.push({ targetRole: "investor" });
    }

    const userFile = await UserFileModel.findOne({
      file: fileId,
      $or: accessConditions,
    });

    if (!userFile) {
      throw new AppError("شما به این فایل دسترسی ندارید", 403);
    }

    return this.fileService.downloadFile(fileId);
  }

  async deleteUserFile(userId: Types.ObjectId, userFileId: string) {
    if (!mongoose.isValidObjectId(userFileId)) {
      throw new AppError("شناسه فایل نامعتبر است", 400);
    }

    const userFile = await UserFileModel.findOneAndDelete({
      _id: userFileId,
      user: userId,
    });

    if (!userFile) {
      throw new AppError("این فایل قابلیت حذف شدن ندارد", 404);
    }

    return userFile;
  }
}
