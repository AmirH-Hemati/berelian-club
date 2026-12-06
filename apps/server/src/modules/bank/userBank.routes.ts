import { Router } from "express";

import { inquiryUserBank } from "./userBank.controller.js";

import { protectedRoute } from "../../middlewares/auth.middleware.js";
import { requiredPermissions } from "../../middlewares/require-permission.js";

const router = Router();

router.use(protectedRoute);

router.post(
  "/bank/inquiry",
  requiredPermissions("userBank.inquiry"),
  inquiryUserBank,
);

export default router;
