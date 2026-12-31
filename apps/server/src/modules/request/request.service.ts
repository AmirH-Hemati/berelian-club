import RequestModel, {
  type RequestDocument,
} from "../../models/request.model.js";

import { AppError } from "../../utils/AppError.js";
import { ApiFeatures } from "../../utils/ApiFeatures.js";

import type { ConversationService } from "../conversation/conversation.service.js";
import type { NotificationService } from "../notification/notification.service.js";
import type { Types } from "mongoose";
import type { UserService } from "../user/user.service.js";
import type { UserDocument, UserRole } from "../../models/user.model.js";
import mongoose from "mongoose";
import type { MessageService } from "../message/message.service.js";
import SmsOutboxModel from "../../models/sms-outbox.model.js";
import { SmsRecipientLogModel } from "../../models/sms-recipient-log.model.js";
import type { SmsJobData } from "../../infrastructure/sms/sms.types.js";
import { ConversationModel } from "../../models/conversation.model.js";
import { MessageModel } from "../../models/message.model.js";
import reminderTemplateSettingService from "../ReminderTemplateSetting/reminder-template-setting.service.js";
import UserModel from "../../models/user.model.js";

export const REQUEST_TYPE_LABELS = {
  renew_contract: "تمدید قرارداد",
  increase_capital: "افزایش سرمایه",
  decrease_capital: "کاهش سرمایه",
  cancel_contract: "لغو قرارداد",
} as const;

export class RequestService {
  constructor(
    private readonly notificationService: NotificationService,
    private readonly conversationService: ConversationService,
    private readonly messageService: MessageService,
    private readonly userService: UserService,
  ) {}

  async createRequest(
    userId: string,
    data: Pick<RequestDocument, "type" | "description">,
  ) {
    const request = await RequestModel.create({
      investor: userId,
      type: data.type,
      description: data.description,
      status: "pending",
      assignedTo: null,
    });

    const receptions = await this.userService.getUsersByRole("reception");

    await this.notificationService.enqueueMany({
      userIds: receptions.map((reception) => reception._id.toString()),
      title: "درخواست جدید",
      message: "یک درخواست جدید ثبت شده است. برای بررسی وارد پنل شوید.",
      type: "request_new",
      link: `/requests/${request._id}`,
      deduplicationKey: (userId) => `request-new-${request._id}-${userId}`,
    });

    return request;
  }
  async approveRequest(requestId: string, receptionId: string) {
    const session = await mongoose.startSession();

    try {
      const result = await session.withTransaction(async () => {
        const request = await RequestModel.findOneAndUpdate(
          {
            _id: requestId,
            status: "pending",
            assignedTo: null,
          },
          {
            $set: {
              status: "approved",
              assignedTo: receptionId,
              assignedAt: new Date(),
            },
          },
          {
            returnDocument: "after",
            runValidators: true,
            session,
          },
        ).populate<{
          investor: {
            _id: mongoose.Types.ObjectId;
            firstName: string;
            lastName: string;
            phoneNumber: string;
          };
        }>("investor", "_id firstName lastName phoneNumber");

        if (!request) {
          const existingRequest =
            await RequestModel.findById(requestId).session(session);

          if (!existingRequest) {
            throw new AppError("درخواستی یافت نشد", 404);
          }

          throw new AppError(
            "این درخواست قبلاً توسط پذیرش دیگری بررسی شده است",
            400,
          );
        }

        if (!request.investor) {
          throw new AppError("اطلاعات کاربر درخواست‌کننده یافت نشد", 404);
        }

        const userId = request.investor._id;

        const conversation = await this.conversationService.createForRequest(
          request._id.toString(),
          userId.toString(),
          receptionId,
          session,
        );

        const template = await reminderTemplateSettingService.getActiveTemplate(
          "request_approved",
          session,
        );

        if (template) {
          const localId = `request-approved-${request._id.toString()}`;

          const templateSnapshot = {
            templateId: template._id.toString(),
            content: template.content,
          };

          const jobData: SmsJobData = {
            source: "reminder",
            reminderType: "request_approved",
            recipientId: userId.toString(),
            templateSnapshot,
            deduplicationKey: localId,
            localId,
          };

          await SmsRecipientLogModel.create(
            [
              {
                source: "reminder",
                reminderType: "request_approved",
                userId,
                phoneNumber: request.investor.phoneNumber,
                localId,
                status: "queued",
              },
            ],
            { session },
          );

          await SmsOutboxModel.create(
            [
              {
                eventType: "sms.send",
                source: "reminder",
                recipientId: userId,
                localId,
                payload: jobData,
                status: "pending",
                attempts: 0,
                nextAttemptAt: new Date(),
              },
            ],
            { session },
          );
        }

        return {
          request,
          conversation,
        };
      });

      if (!result) {
        throw new Error("تأیید درخواست با موفقیت انجام نشد");
      }

      return {
        request: result.request,
        conversation: result.conversation,
      };
    } finally {
      await session.endSession();
    }
  }

  async completeRequest(requestId: string) {
    const request = await RequestModel.findOneAndUpdate(
      {
        _id: requestId,
        status: "approved",
      },
      {
        $set: {
          status: "completed",
          completedAt: new Date(),
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!request) {
      const existingRequest = await RequestModel.exists({
        _id: requestId,
      });

      if (!existingRequest) {
        throw new AppError("درخواستی یافت نشد", 404);
      }

      throw new AppError("فقط درخواست‌های تایید شده را می‌توان تکمیل کرد", 400);
    }

    const conversation =
      await this.conversationService.closeByRequest(requestId);

    await this.notificationService.enqueue({
      userId: request.investor._id.toString(),
      title: "درخواست شما تکمیل شد",
      message:
        "درخواست شما با موفقیت تکمیل شد و مکالمه مربوط به این درخواست بسته شد.",
      type: "request_completed",
      link: `/requests/${request._id}`,
      deduplicationKey: `request-completed-${request._id}`,
    });

    return {
      request,
      conversation,
    };
  }

  async rejectRequest(
    requestId: string,
    reason: string | undefined,
    adminId: Types.ObjectId,
  ) {
    const request = await RequestModel.findOneAndUpdate(
      {
        _id: requestId,
        status: "pending",
      },
      {
        $set: {
          status: "cancelled",
          cancellationReason: reason || "کنسل شده توسط ادمین",
          cancelledBy: adminId,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!request) {
      const existingRequest = await RequestModel.exists({
        _id: requestId,
      });

      if (!existingRequest) {
        throw new AppError("درخواستی یافت نشد", 404);
      }

      throw new AppError(
        "این درخواست قبلاً بررسی شده و امکان لغو آن وجود ندارد",
        400,
      );
    }

    await this.notificationService.enqueue({
      userId: request.investor._id.toString(),
      title: "درخواست شما لغو شد",
      message: `درخواست ${REQUEST_TYPE_LABELS[request.type]} شما لغو شد.`,
      type: "request_rejected",
      link: `/requests/${request._id}`,
      deduplicationKey: `request-cancelled-${request._id}`,
    });

    return request;
  }

  getUserRequests = async (
    userId: string,
    queryString: Record<string, any>,
  ) => {
    const features = new ApiFeatures<RequestDocument>(
      RequestModel.find({
        investor: userId,
      }),
      queryString,
    );

    features.filter();

    await features.searchReference(UserModel, "assignedTo", [
      "firstName",
      "lastName",
      "phoneNumber",
    ]);

    features.sort().fields();

    const pagination = await features.pagination();

    const requests = await features.query;

    return {
      data: requests,
      pagination,
    };
  };

  async getTodayRequests() {
    const startOfDay = new Date();

    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();

    endOfDay.setHours(23, 59, 59, 999);

    return RequestModel.find({
      createdAt: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
    })
      .populate("investor", "firstName lastName phoneNumber email")
      .sort({
        createdAt: -1,
      });
  }
  async getUnassignedPendingRequests(query: Record<string, unknown>) {
    const features = new ApiFeatures(
      RequestModel.find({
        status: "pending",
        assignedTo: null,
      }),
      query,
    )
      .filter()
      .search()
      .sort()
      .fields();

    const { total, limit, page, totalPages } = await features.pagination();

    const requests = await features.query;

    return {
      requests,
      pagination: {
        total,
        limit,
        page,
        totalPages,
      },
    };
  }

  async getRequestsAssignedToUser(
    userId: string,
    query: Record<string, unknown>,
  ) {
    const features = new ApiFeatures(
      RequestModel.find({
        assignedTo: userId,
      }),
      query,
    )
      .filter()
      .search()
      .sort()
      .fields();

    const { total, limit, page, totalPages } = await features.pagination();

    const requests = await features.query;

    return {
      requests,
      pagination: {
        total,
        limit,
        page,
        totalPages,
      },
    };
  }
  getRequests = async (queryString: Record<string, any>) => {
    const features = new ApiFeatures<RequestDocument>(
      RequestModel.find(),
      queryString,
    );

    features.filter();

    await features.searchReference(UserModel, "investor", [
      "firstName",
      "lastName",
      "phoneNumber",
    ]);

    features.sort().fields();

    const pagination = await features.pagination();

    const requests = await features.query;

    return {
      data: requests,
      pagination,
    };
  };

  async getMyActiveRequests(userId: string, query: Record<string, unknown>) {
    const features = new ApiFeatures(
      RequestModel.find({
        status: "approved",
        assignedTo: userId,
      }),
      query,
    )
      .filter()
      .search()
      .sort()
      .fields();

    const { total, limit, page, totalPages } = await features.pagination();

    const requests = await features.query;
    const unreadCounts = await this.getUnreadCounts(requests, userId);

    const requestsWithUnreadCount = requests.map((request) => ({
      ...request.toObject(),
      unreadCount: unreadCounts.get(request._id.toString()) ?? 0,
    }));

    return {
      requests: requestsWithUnreadCount,
      pagination: {
        totalPages,
        total,
        limit,
        page,
      },
    };
  }

  async countInvestorNewRequests(investorId: string) {
    return RequestModel.countDocuments({
      status: "pending",
      investor: investorId,
    });
  }

  async countNewRequests() {
    return RequestModel.countDocuments({
      status: "pending",
      assignedTo: null,
    });
  }

  async countAssignedRequests(userId: string) {
    return RequestModel.countDocuments({
      assignedTo: userId,
    });
  }

  async countMonthlyCompletedRequests(
    userId: string,
    startDate: Date,
    endDate: Date,
  ) {
    return RequestModel.countDocuments({
      assignedTo: userId,
      status: "completed",
      completedAt: {
        $gte: startDate,
        $lt: endDate,
      },
    });
  }
  async getReceptionPerformance(
    receptions: UserDocument[],
    startDate: Date,
    endDate: Date,
  ) {
    const receptionIds = receptions.map((user) => user._id);

    const performance = await RequestModel.aggregate([
      {
        $match: {
          assignedTo: { $in: receptionIds },
        },
      },
      {
        $group: {
          _id: "$assignedTo",

          totalAssigned: {
            $sum: 1,
          },

          monthlyAssigned: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ["$assignedAt", startDate] },
                    { $lt: ["$assignedAt", endDate] },
                  ],
                },
                1,
                0,
              ],
            },
          },

          monthlyCompleted: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$status", "completed"] },
                    { $gte: ["$completedAt", startDate] },
                    { $lt: ["$completedAt", endDate] },
                  ],
                },
                1,
                0,
              ],
            },
          },

          inProgress: {
            $sum: {
              $cond: [{ $eq: ["$status", "approved"] }, 1, 0],
            },
          },
        },
      },
    ]);

    const performanceMap = new Map(
      performance.map((item) => [item._id.toString(), item]),
    );

    return receptions.map((reception) => {
      const stats = performanceMap.get(reception._id.toString());

      return {
        user: reception,
        stats: {
          totalAssigned: stats?.totalAssigned ?? 0,
          monthlyAssigned: stats?.monthlyAssigned ?? 0,
          monthlyCompleted: stats?.monthlyCompleted ?? 0,
          inProgress: stats?.inProgress ?? 0,
        },
      };
    });
  }

  async getYearlyRequestStats(boundaries: Date[]) {
    const result = await RequestModel.aggregate<{
      _id: Date;
      count: number;
    }>([
      {
        $match: {
          createdAt: {
            $gte: boundaries[0],
            $lt: boundaries[12],
          },
        },
      },
      {
        $bucket: {
          groupBy: "$createdAt",
          boundaries,
          output: {
            count: { $sum: 1 },
          },
        },
      },
    ]);

    return result.map((item) => ({
      month:
        boundaries.findIndex(
          (boundary) => boundary.getTime() === new Date(item._id).getTime(),
        ) + 1,
      count: item.count,
    }));
  }

  async deleteRequest(request: RequestDocument) {
    const session = await mongoose.startSession();

    try {
      session.startTransaction();

      const conversation = await this.conversationService.findByRequest(
        request._id.toString(),
        session,
      );

      if (conversation) {
        await this.messageService.deleteByConversation(
          conversation._id.toString(),
          session,
        );

        await this.conversationService.deleteConversation(
          conversation._id.toString(),
          session,
        );
      }

      await request.deleteOne({ session });

      await session.commitTransaction();
    } catch (error) {
      if (session.inTransaction()) {
        await session.abortTransaction();
      }

      throw error;
    } finally {
      await session.endSession();
    }
  }
  private async getUnreadCounts(requests: any[], userId: string) {
    if (!requests.length) return new Map<string, number>();

    // پیدا کردن گفتگوهای مربوط به درخواست‌ها
    const conversations = await ConversationModel.find({
      request: {
        $in: requests.map((request) => request._id),
      },
    })
      .select("_id request")
      .lean();

    if (!conversations.length) return new Map<string, number>();

    // محاسبه تعداد پیام‌های خوانده‌نشده
    const unreadMessages = await MessageModel.aggregate([
      {
        $match: {
          conversation: {
            $in: conversations.map((conversation) => conversation._id),
          },
          receiver: new mongoose.Types.ObjectId(userId),
          isRead: false,
        },
      },
      {
        $group: {
          _id: "$conversation",
          count: { $sum: 1 },
        },
      },
    ]);

    // تبدیل نتیجه به Map بر اساس requestId
    const countsByConversation = new Map(
      unreadMessages.map((item) => [item._id.toString(), item.count]),
    );

    const countsByRequest = new Map<string, number>();

    for (const conversation of conversations) {
      countsByRequest.set(
        conversation.request.toString(),
        countsByConversation.get(conversation._id.toString()) ?? 0,
      );
    }

    return countsByRequest;
  }
}
