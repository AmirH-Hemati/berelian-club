import express from "express";

import {
  deleteRequest,
  createRequest,
  getRequest,
  getRequests,
  updateRequest,
  setRequestUserId,
  approveRequest,
  rejectRequest,
  getUserRequests,
  getTodayRequests,
  completeRequest,
  getUserRequestsByParams,
  getMyActiveRequests,
} from "./request.controller.js";

import { createRequestSchema } from "@repo/schema";

import { protectedRoute } from "../../middlewares/auth.middleware.js";
import { requiredPermissions } from "../../middlewares/require-permission.js";
import { validateZod } from "../../middlewares/validateZod.js";
import { authorize } from "../auth/authorization.middleware.js";

const router = express.Router();

router.use(protectedRoute);

router
  .route("/")
  .get(requiredPermissions("requests.read"), getRequests)
  .post(validateZod(createRequestSchema), setRequestUserId, createRequest);

router.get("/myRequests", getUserRequests);

router.get("/my-active", getMyActiveRequests);

router.get("/today", requiredPermissions("requests.read"), getTodayRequests);

router.get(
  "/userRequests/:id",
  requiredPermissions("requests.read"),
  getUserRequestsByParams,
);

router.get("/:id", authorize("request", "read"), getRequest);

router.delete(
  "/:id",
  authorize("request", "delete"),
  deleteRequest,
);

router.patch(
  "/:id/complete",
  requiredPermissions("requests.update"),
  authorize("request", "complete"),
  completeRequest,
);

router.patch(
  "/:id/approve",
  requiredPermissions("requests.update"),
  authorize("request", "approve"),
  approveRequest,
);

router.patch(
  "/:id/reject",
  requiredPermissions("requests.update"),
  authorize("request", "reject"),
  rejectRequest,
);

// router.patch(
//   "/:id",
//   requiredPermissions("requests.update"),
//   authorize("request", "update"),
//   updateRequest,
// );

export default router;
