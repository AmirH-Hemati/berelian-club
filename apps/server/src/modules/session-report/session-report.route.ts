import express from "express";

import {
  createSessionReport,
  deleteSessionReport,
  getSessionReport,
} from "./session-report.controller.js";

import { sessionReportSchema } from "@repo/schema";

import { protectedRoute } from "../../middlewares/auth.middleware.js";
import { requiredPermissions } from "../../middlewares/require-permission.js";
import { convertDateFields } from "../../middlewares/convertDateFields.js";
import { validateZod } from "../../middlewares/validateZod.js";

import { authorize } from "../auth/authorization.middleware.js";

const router = express.Router();

router.use(protectedRoute);

router.post(
  "/",
  requiredPermissions("sessionReports.create"),
  authorize("appointment", "createSessionReport", "appointment", "body"),
  convertDateFields(["followUpDate"]),
  validateZod(sessionReportSchema),
  createSessionReport,
);

router.get("/:appointmentId", getSessionReport);

router.delete(
  "/:id",
  requiredPermissions("sessionReports.delete"),
  authorize("sessionReport", "delete"),
  deleteSessionReport,
);

export default router;
