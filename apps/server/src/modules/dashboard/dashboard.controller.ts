import type { Request, Response } from "express";

import type { UserDocument } from "../../models/user.model.js";
import CatchError from "../../utils/catchAsync.js";
import { dashboardService } from "../../container/index.js";

export const getStatsInvestorDashboard = CatchError(
  async (req: Request, res: Response) => {
    const userId = (req.user as UserDocument)._id.toString();

    const stats = await dashboardService.getUserStats(userId);

    res.status(200).json({
      status: "success",
      data: stats,
    });
  },
);

export const getSidebarStats = CatchError(
  async (req: Request, res: Response) => {
    const sidebarStats = await dashboardService.getSidebarStats();

    res.status(200).json({
      status: "success",
      data: sidebarStats,
    });
  },
);

export const getStatsAdminDashboard = CatchError(
  async (req: Request, res: Response) => {
    const user = req.user as UserDocument;
    const stats = await dashboardService.getAdminDashboard(user._id.toString());

    res.status(200).json({
      status: "success",
      data: stats,
    });
  },
);

export const getReceptionDashboardController = CatchError(
  async (req: Request, res: Response) => {
    const userId = (req.user as UserDocument)._id.toString();

    const dashboard = await dashboardService.getReceptionDashboard(userId);

    return res.status(200).json({
      status: "success",
      data: dashboard,
    });
  },
);

export const getConsultantDashboardController = CatchError(
  async (req: Request, res: Response) => {
    const userId = (req.user as UserDocument)._id.toString();

    const dashboard = await dashboardService.getConsultantDashboard(userId);

    return res.status(200).json({
      status: "success",
      data: dashboard,
    });
  },
);
