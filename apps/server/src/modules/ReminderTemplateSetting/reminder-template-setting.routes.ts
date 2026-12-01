import { Router } from "express";

import reminderTemplateSettingController from "./reminder-template-setting.controller.js";

import { REMINDER_TYPES } from "./reminder-template-setting.types.js";

const router = Router();

const validateReminderType = (req: any, res: any, next: any) => {
  const reminderType = req.params.reminderType;

  if (
    !REMINDER_TYPES.includes(reminderType as (typeof REMINDER_TYPES)[number])
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid reminder type",
    });
  }

  next();
};

router.get("/", reminderTemplateSettingController.getAll);

router.get(
  "/:reminderType",
  validateReminderType,
  reminderTemplateSettingController.getByType,
);

router.put(
  "/:reminderType",
  validateReminderType,
  reminderTemplateSettingController.update,
);

router.patch(
  "/:reminderType/active",
  validateReminderType,
  reminderTemplateSettingController.setActive,
);

router.delete(
  "/:reminderType",
  validateReminderType,
  reminderTemplateSettingController.delete,
);

export default router;
