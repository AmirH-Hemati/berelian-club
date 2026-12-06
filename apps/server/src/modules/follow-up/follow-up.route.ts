import { Router } from "express";

import {
  completeFollowUp,
  deleteFollowUp,
  getAllFollowUps,
  getFollowUp,
  getOverdueFollowUps,
  getTodayFollowUps,
} from "./follow-up.controller.js";

import { protectedRoute } from "../../middlewares/auth.middleware.js";
import { requiredPermissions } from "../../middlewares/require-permission.js";
import { authorize } from "../auth/authorization.middleware.js";

const router = Router();

router.use(protectedRoute);

router.get("/", requiredPermissions("followUps.read"), getAllFollowUps);

router.get("/today", requiredPermissions("followUps.read"), getTodayFollowUps);

router.get(
  "/overdue",
  requiredPermissions("followUps.read"),
  getOverdueFollowUps,
);

router.patch(
  "/:id/complete",
  requiredPermissions("followUps.update"),
  authorize("followUp", "complete"),
  completeFollowUp,
);

router
  .route("/:id")
  .get(requiredPermissions("followUps.read"), getFollowUp)
  .delete(
    requiredPermissions("followUps.delete"),
    authorize("followUp", "delete"),
    deleteFollowUp,
  );

export default router;
