import express from "express";
import { createAppointmentSchema } from "@repo/schema";

import { validateZod } from "../../middlewares/validateZod.js";
import { protectedRoute } from "../../middlewares/auth.middleware.js";
import { requiredPermissions } from "../../middlewares/require-permission.js";
import { convertDateFields } from "../../middlewares/convertDateFields.js";

import {
  approveAppointmentController,
  completeAppointmentController,
  createAppointmentController,
  deleteAppointment,
  getAppointment,
  getAppointments,
  getTodayAppointmentsController,
  getUserAppointmentsByParamsController,
  getUserAppointmentsController,
  rejectAppointmentController,
  rescheduleAppointmentController,
  setAppointmentUserId,
} from "./appointment.controller.js";

import { authorize } from "../auth/authorization.middleware.js";

const router = express.Router();

router.use(protectedRoute);

router
  .route("/")
  .get(requiredPermissions("appointments.read"), getAppointments)
  .post(
    convertDateFields(["appointmentDate"]),
    validateZod(createAppointmentSchema),
    setAppointmentUserId,
    createAppointmentController,
  );

router.get(
  "/today",
  requiredPermissions("appointments.read"),
  getTodayAppointmentsController,
);

router.get("/myAppointments", getUserAppointmentsController);

router.get(
  "/userAppointments/:id",
  requiredPermissions("appointments.read"),
  getUserAppointmentsByParamsController,
);

router.get("/:id", authorize("appointment", "read"), getAppointment);

router.delete("/:id", authorize("appointment", "delete"), deleteAppointment);

router.patch(
  "/:id/approve",
  requiredPermissions("appointments.update"),
  authorize("appointment", "approve"),
  approveAppointmentController,
);

router.patch(
  "/:id/reject",
  requiredPermissions("appointments.update"),
  authorize("appointment", "reject"),
  rejectAppointmentController,
);

router.patch(
  "/:id/complete",
  requiredPermissions("appointments.update"),
  authorize("appointment", "complete"),
  completeAppointmentController,
);

router.patch(
  "/:id/reschedule",
  requiredPermissions("appointments.update"),
  authorize("appointment", "reschedule"),
  rescheduleAppointmentController,
);

export default router;
