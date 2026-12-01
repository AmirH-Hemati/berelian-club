import { Router } from "express";
import {
  createSmsCampaign,
  getSmsCampaigns,
} from "./sms-campaign.controller.js";
import { createSmsCampaignSchema } from "@repo/schema";
import { validateZod } from "../../middlewares/validateZod.js";
import { protectedRoute } from "../../middlewares/auth.middleware.js";

const router = Router();

router.use(protectedRoute);
// router.use(restrictTo("admin"));

router.get("/", getSmsCampaigns);
router.post(
  "/",
  validateZod(createSmsCampaignSchema),

  createSmsCampaign,
);

export default router;
