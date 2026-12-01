import { smsCampaignService } from "../../container/index.js";
import { getAll } from "../../controllers/handlerFactory.js";
import type { UserDocument } from "../../models/user.model.js";
import CatchError from "../../utils/catchAsync.js";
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
