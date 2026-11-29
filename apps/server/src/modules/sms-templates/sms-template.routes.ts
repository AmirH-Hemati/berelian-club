import { Router } from "express";
import { protectedRoute } from "../../middlewares/auth.middleware.js";
import { restrictTo } from "../../middlewares/authorization.middleware.js";
import {
  createSmsTemplateSchema,
  getSmsTemplatesQuerySchema,
} from "./sms-template.validation.js";
import {
  createTemplate,
  deleteTemplate,
  getAllTemplates,
  getSmsTemplateVariables,
  getTemplate,
  updateTemplate,
} from "./sms-template.controller.js";

const router = Router();

router.use(protectedRoute, restrictTo("admin", "reception"));

router.get(
  "/variables",
  // requirePermission("sms-templates", "read"),
  getSmsTemplateVariables,
);

router
  .route("/")
  .post(
    // validateRequest(createSmsTemplateSchema),
    createTemplate,
  )
  .get(
    // validateRequest(getSmsTemplatesQuerySchema, "query"),
    getAllTemplates,
  );

router
  .route("/:id")
  .get(
    // validateRequest(smsTemplateIdSchema, "params"),
    getTemplate,
  )
  .patch(
    // validateRequest(smsTemplateIdSchema, "params"),
    // validateRequest(updateSmsTemplateSchema),
    updateTemplate,
  )
  .delete(
    // validateRequest(smsTemplateIdSchema, "params"),
    deleteTemplate,
  );

export default router;
