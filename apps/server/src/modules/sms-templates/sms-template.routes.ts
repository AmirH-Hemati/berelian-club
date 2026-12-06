import { Router } from "express";
import { protectedRoute } from "../../middlewares/auth.middleware.js";
import { requiredPermissions } from "../../middlewares/require-permission.js";
import { smsTemplateSchema } from "@repo/schema";

import {
  createTemplate,
  deleteTemplate,
  getAllTemplates,
  getSmsTemplateVariables,
  getTemplate,
  toggleSmsTemplateActive,
  updateTemplate,
} from "./sms-template.controller.js";

import { validateZod } from "../../middlewares/validateZod.js";

const router = Router();

router.use(protectedRoute);

router.get(
  "/variables",
  requiredPermissions("sms-templates.read"),
  getSmsTemplateVariables,
);

router
  .route("/")
  .post(
    requiredPermissions("sms-templates.create"),
    validateZod(smsTemplateSchema),
    createTemplate,
  )
  .get(requiredPermissions("sms-templates.read"), getAllTemplates);

router.patch(
  "/:id/toggle-active",
  requiredPermissions("sms-templates.update"),
  toggleSmsTemplateActive,
);

router
  .route("/:id")
  .get(requiredPermissions("sms-templates.read"), getTemplate)
  .patch(requiredPermissions("sms-templates.update"), updateTemplate)
  .delete(requiredPermissions("sms-templates.delete"), deleteTemplate);

export default router;
