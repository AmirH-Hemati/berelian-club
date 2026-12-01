import type { Request, Response, NextFunction } from "express";

import reminderTemplateSettingService from "./reminder-template-setting.service.js";

import type { ReminderType } from "./reminder-template-setting.types.js";

class ReminderTemplateSettingController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const settings = await reminderTemplateSettingService.getAll();

      res.status(200).json({
        success: true,
        data: settings,
      });
    } catch (error) {
      next(error);
    }
  }

  async getByType(req: Request, res: Response, next: NextFunction) {
    try {
      const reminderType = req.params.reminderType as ReminderType;

      const setting =
        await reminderTemplateSettingService.getByType(reminderType);

      res.status(200).json({
        success: true,
        data: setting,
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const reminderType = req.params.reminderType as ReminderType;

      const setting = await reminderTemplateSettingService.update(
        reminderType,
        req.body,
      );

      res.status(200).json({
        success: true,
        message: "Reminder template setting updated",
        data: setting,
      });
    } catch (error) {
      next(error);
    }
  }

  async setActive(req: Request, res: Response, next: NextFunction) {
    try {
      const reminderType = req.params.reminderType as ReminderType;

      const { isActive } = req.body;

      const setting = await reminderTemplateSettingService.setActive(
        reminderType,
        isActive,
      );

      res.status(200).json({
        success: true,
        message: "Reminder status updated",
        data: setting,
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const reminderType = req.params.reminderType as ReminderType;

      await reminderTemplateSettingService.delete(reminderType);

      res.status(200).json({
        success: true,
        message: "Reminder template setting deleted",
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new ReminderTemplateSettingController();
