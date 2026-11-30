import mongoose from "mongoose";

import type { UserService } from "../user/user.service.js";
import SmsTemplateModel from "../sms-templates/sms-template.model.js";
import type { CreateSmsCampaignInput, SmsRecipientRole } from "@repo/schema";
import { AppError } from "../../utils/AppError.js";
import SmsCampaignModel from "./sms-campaign.model.js";
import type { SmsJobData } from "../../infrastructure/sms/sms.types.js";
import type { Queue } from "bullmq";

export class SmsCampaignService {
  constructor(
    private readonly userService: UserService,
    private readonly smsQueue: Queue<SmsJobData>,
  ) {}

  private async getRecipientsByRole(role: SmsRecipientRole) {
    switch (role) {
      case "investor":
        return this.userService.getUsersByRole("investor");

      case "admin":
        return this.userService.getUsersByRole("admin");

      case "consultant":
        return this.userService.getUsersByRole("consultant");

      case "reception":
        return this.userService.getUsersByRole("reception");
    }
  }

  async createCampaign(data: CreateSmsCampaignInput, adminId: string) {
    const template = await SmsTemplateModel.findOne({
      _id: data.templateId,
      isActive: true,
      isDeleted: false,
    });

    if (!template) {
      throw new AppError("قالب پیامکی فعال پیدا نشد", 404);
    }

    const users = await this.getRecipientsByRole(data.recipientRole);

    // const recipients = users?.filter(
    //   (user) =>
    //     user.isActive &&
    //     typeof user.phoneNumber === "string" &&
    //     user.phoneNumber.trim().length > 0,
    // );

    if (!users || users?.length === 0) {
      throw new AppError(
        "کاربر فعالی با شماره موبایل معتبر در این نقش پیدا نشد",
        404,
      );
    }

    const campaign = await SmsCampaignModel.create({
      template: template._id,

      templateSnapshot: {
        name: template.name,
        content: template.content,
        variables: template.variables,
      },

      recipientRole: data.recipientRole,

      createdBy: new mongoose.Types.ObjectId(adminId),

      totalRecipients: users.length,
      queuedCount: 0,
      sentCount: 0,
      failedCount: 0,

      status: "queued",
    });

    try {
      const jobs = users.map((user) => ({
        name: "sms" as const,
        data: {
          campaignId: campaign._id.toString(),
          recipientId: user._id.toString(),
          localId: user._id.toString(),
        } as SmsJobData,
        opts: {
          jobId: `${campaign._id}-${user._id}`,
        },
      }));

      await this.smsQueue.addBulk(jobs);

      campaign.queuedCount = users.length;
      await campaign.save();
    } catch (error) {
      campaign.status = "failed";
      await campaign.save();

      throw error;
    }

    return {
      campaignId: campaign._id,
      templateName: template.name,
      recipientRole: data.recipientRole,
      totalRecipients: users.length,
      status: campaign.status,
    };
  }
}
