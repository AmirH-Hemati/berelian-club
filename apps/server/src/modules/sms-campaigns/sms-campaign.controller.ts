import mongoose from "mongoose";

import { smsCampaignService } from "../../container/index.js";
import { getAll } from "../../controllers/handlerFactory.js";
import type { UserDocument } from "../../models/user.model.js";
import CatchError from "../../utils/catchAsync.js";
import { AppError } from "../../utils/AppError.js";
import SmsCampaignModel from "./sms-campaign.model.js";
import type { SmsCampaignDocument } from "./sms-campaign.types.js";

export const createSmsCampaign = CatchError(async (req, res) => {
  const adminId = (req.user as UserDocument)._id.toString();

  const campaign = await smsCampaignService.createCampaign(req.body, adminId);

  res.status(202).json({
    status: "success",
    message: "درخواست ارسال پیامک ثبت شد",
    data: campaign,
  });
});

export const getSmsCampaigns = getAll<SmsCampaignDocument>(SmsCampaignModel);

export const getSmsCampaignById = CatchError(async (req, res) => {
  const campaignId = req.params.id as string;

  if (!mongoose.Types.ObjectId.isValid(campaignId)) {
    throw new AppError("شناسه کمپین معتبر نیست", 400);
  }

  const campaign = await smsCampaignService.getCampaignById(campaignId);

  res.status(200).json({
    status: "success",
    data: campaign,
  });
});

export const getSmsCampaignLogs = CatchError(async (req, res) => {
  const campaignId = req.params.id as string;

  if (!mongoose.Types.ObjectId.isValid(campaignId)) {
    throw new AppError("شناسه کمپین معتبر نیست", 400);
  }

  const result = await smsCampaignService.getCampaignLogs(
    campaignId,
    req.query,
  );

  res.status(200).json({
    status: "success",
    data: result.data,
    pagination: result.pagination,
  });
});
