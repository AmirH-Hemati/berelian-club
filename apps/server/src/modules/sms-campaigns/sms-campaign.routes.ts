import { Router } from "express";

import {
  createSmsCampaign,
  getSmsCampaigns,
  getSmsCampaignById,
  getSmsCampaignLogs,
} from "./sms-campaign.controller.js";

import { createSmsCampaignSchema } from "@repo/schema";
import { validateZod } from "../../middlewares/validateZod.js";
import { protectedRoute } from "../../middlewares/auth.middleware.js";
import { requiredPermissions } from "../../middlewares/require-permission.js";

const router = Router();

router.use(protectedRoute);

router.get("/", requiredPermissions("sms-campaigns.read"), getSmsCampaigns);

router.post(
  "/",
  requiredPermissions("sms-campaigns.create"),
  validateZod(createSmsCampaignSchema),
  createSmsCampaign,
);

router.get(
  "/:id/logs",
  requiredPermissions("sms-campaigns.read"),
  getSmsCampaignLogs,
);

router.get(
  "/:id",
  requiredPermissions("sms-campaigns.read"),
  getSmsCampaignById,
);

export default router;
