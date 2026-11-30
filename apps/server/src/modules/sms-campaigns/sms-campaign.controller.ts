import { smsCampaignService } from "../../container/index.js";
import type { UserDocument } from "../../models/user.model.js";
import CatchError from "../../utils/catchAsync.js";

export const createSmsCampaign = CatchError(async (req, res) => {
  const adminId = (req.user as UserDocument)._id.toString();

  const campaign = await smsCampaignService.createCampaign(req.body, adminId);

  res.status(202).json({
    status: "success",
    message: "درخواست ارسال پیامک ثبت شد",
    data: campaign,
  });
});
