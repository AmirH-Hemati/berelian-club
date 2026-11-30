import { Router } from "express";
import { createSmsCampaign } from "./sms-campaign.controller.js";
import { createSmsCampaignSchema } from "@repo/schema";
import { validateZod } from "../../middlewares/validateZod.js";
import { protectedRoute } from "../../middlewares/auth.middleware.js";
import { restrictTo } from "../../middlewares/authorization.middleware.js";

const router = Router();

router.use(protectedRoute);
// router.use(restrictTo("admin"));
router.post(
  "/",
  validateZod(createSmsCampaignSchema),

  createSmsCampaign,
);

export default router;
