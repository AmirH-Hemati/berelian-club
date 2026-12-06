import mongoose from "mongoose";

import type { UserService } from "../user/user.service.js";
import SmsTemplateModel from "../sms-templates/sms-template.model.js";
import type { CreateSmsCampaignInput, SmsRecipientRole } from "@repo/schema";
import { AppError } from "../../utils/AppError.js";
import SmsCampaignModel from "./sms-campaign.model.js";
import type { SmsJobData } from "../../infrastructure/sms/sms.types.js";
import type { Queue } from "bullmq";
import { SmsRecipientLogModel } from "../../models/sms-recipient-log.model.js";
import SmsOutboxModel from "../../models/sms-outbox.model.js";
import { ApiFeatures } from "../../utils/ApiFeatures.js";

export class SmsCampaignService {
  constructor(
    private readonly userService: UserService,
    private readonly smsQueue: Queue<SmsJobData>,
  ) {}
  private async getRecipientsByRole(role: SmsRecipientRole) {
    switch (role) {
      case "all":
        return this.userService.getUsersByRole("all");

      case "investor":
      case "admin":
      case "consultant":
      case "reception":
        return this.userService.getUsersByRole(role);
    }
  }
  async createCampaign(data: CreateSmsCampaignInput, adminId: string) {
    const template = await SmsTemplateModel.findOne({
      _id: data.templateId,
      isActive: true,
      isDeleted: false,
    }).lean();

    if (!template) {
      throw new AppError("قالب پیامکی فعال پیدا نشد", 404);
    }

    const users = await this.getRecipientsByRole(data.recipientRole);

    if (!users || users.length === 0) {
      throw new AppError(
        "کاربر فعالی با شماره موبایل معتبر در این نقش پیدا نشد",
        404,
      );
    }

    const campaignId = new mongoose.Types.ObjectId();
    const createdBy = new mongoose.Types.ObjectId(adminId);

    const recipients = users.map((user) => {
      const recipientId = new mongoose.Types.ObjectId(user._id.toString());

      const localId = `${campaignId}-${recipientId}`;

      const jobData: SmsJobData = {
        source: "campaign",
        campaignId: campaignId.toString(),
        recipientId: recipientId.toString(),
        localId,
      };

      return {
        recipientId,
        localId,
        jobData,
        log: {
          source: "campaign" as const,
          campaignId,
          userId: recipientId,
          phoneNumber: user.phoneNumber,
          message: "",
          localId,
          status: "queued" as const,
        },
        outbox: {
          eventType: "sms.send" as const,
          source: "campaign" as const,
          campaignId,
          recipientId,
          localId,
          payload: jobData,
          status: "pending" as const,
          attempts: 0,
          nextAttemptAt: new Date(),
        },
      };
    });

    const campaignData = {
      _id: campaignId,
      template: template._id,
      templateSnapshot: {
        name: template.name,
        content: template.content,
        variables: template.variables,
      },
      recipientRole: data.recipientRole,
      createdBy,
      totalRecipients: recipients.length,
      queuedCount: recipients.length,
      sentCount: 0,
      failedCount: 0,
      status: "queued" as const,
    };

    const session = await mongoose.startSession();

    try {
      await session.withTransaction(
        async () => {
          await SmsCampaignModel.create([campaignData], { session });

          await SmsRecipientLogModel.insertMany(
            recipients.map((item) => item.log),
            {
              session,
              ordered: true,
            },
          );

          await SmsOutboxModel.insertMany(
            recipients.map((item) => item.outbox),
            {
              session,
              ordered: true,
            },
          );
        },
        {
          readPreference: "primary",
          readConcern: { level: "snapshot" },
          writeConcern: { w: "majority" },
        },
      );
    } finally {
      await session.endSession();
    }

    return {
      campaignId,
      templateName: template.name,
      recipientRole: data.recipientRole,
      totalRecipients: recipients.length,
      queuedCount: recipients.length,
      status: "queued",
    };
  }

  async getCampaignById(campaignId: string) {
    const campaign = await SmsCampaignModel.findById(campaignId)
      .populate("createdBy", "firstName lastName name email photo")
      .lean();

    if (!campaign) {
      throw new AppError("کمپین پیامکی پیدا نشد", 404);
    }

    return campaign;
  }

  async getCampaignLogs(campaignId: string, query: Record<string, unknown>) {
    const features = new ApiFeatures(
      SmsRecipientLogModel.find({
        campaignId: new mongoose.Types.ObjectId(campaignId),
        source: "campaign",
      }),
      query,
    )
      .filter()
      .search()
      .sort()
      .fields();

    const { total, limit, page, totalPages } = await features.pagination();

    const logs = await features.query.lean();

    return {
      data: logs,
      pagination: {
        total,
        limit,
        page,
        totalPages,
      },
    };
  }
}
