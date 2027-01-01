import { DateTime } from "luxon";
import { toJalaali, toGregorian } from "jalaali-js";

import type { UserService } from "../user/user.service.js";
import type { RequestService } from "../request/request.service.js";
import type { NotificationService } from "../notification/notification.service.js";
import type { AppointmentService } from "../appointment/appointment.service.js";
import type { FollowUpService } from "../follow-up/follow-up.service.js";
import { SmsRecipientLogModel } from "../../models/sms-recipient-log.model.js";
import type { SmsService } from "../../services/sms/sms.service.js";
import type { BankInquiryService } from "../../services/bankInquiry/bankInquiry.service.js";

export class DashboardService {
  constructor(
    private readonly userService: UserService,
    private readonly requestService: RequestService,
    private readonly notificationService: NotificationService,
    private readonly appointmentService: AppointmentService,
    private readonly followUpService: FollowUpService,
    private readonly smsService: SmsService,
    private readonly bankInquiryService: BankInquiryService,
  ) {}

  async getUserStats(userId: string) {
    const [
      activeContractDays,
      pendingRequests,
      approvedAppointments,
      unreadNotifications,
    ] = await Promise.all([
      this.userService.getContractDaysRemaining(userId),
      this.requestService.countInvestorNewRequests(userId),
      this.appointmentService.investorCountApprovedAppointments(userId),
      this.notificationService.countUnread(userId),
    ]);

    return {
      activeContractDays,
      pendingRequests,
      approvedAppointments,
      unreadNotifications,
    };
  }

  async getAdminDashboard(userId: string) {
    const now = DateTime.now().setZone("Asia/Tehran");

    const startOfDay = now.startOf("day").toUTC().toJSDate();

    const tomorrowStart = now
      .plus({ days: 1 })
      .startOf("day")
      .toUTC()
      .toJSDate();

    const startOfMonth = now.startOf("month").toUTC().toJSDate();

    const endOfMonth = now
      .plus({ months: 1 })
      .startOf("month")
      .toUTC()
      .toJSDate();

    const yearBoundaries = this.getPersianYearBoundaries(now);

    const [
      investorsCount,
      pendingRequestsCount,
      pendingAppointmentsCount,
      receptions,
      consultants,
      monthlyRequests,
      monthlyAppointments,
      unreadNotificationsCount,
      smsDashboard,
      walletBalance,
    ] = await Promise.all([
      this.userService.countUsersByRole("investor"),
      this.requestService.countNewRequests(),
      this.appointmentService.countPendingAppointments(),
      this.userService.getUsersByRole("reception"),
      this.userService.getUsersByRole("consultant"),
      this.requestService.getYearlyRequestStats(yearBoundaries),
      this.appointmentService.getYearlyAppointmentStats(yearBoundaries),
      this.notificationService.countUnread(userId),
      this.getSmsDashboardStats(),

      this.bankInquiryService.getWalletBalance().catch((error) => {
        console.error("Zohal wallet balance error:", error);
        return null;
      }),
    ]);

    const [receptionPerformance, consultantPerformance] = await Promise.all([
      this.requestService.getReceptionPerformance(
        receptions,
        startOfMonth,
        endOfMonth,
      ),

      this.appointmentService.getConsultantPerformance(
        consultants,
        startOfMonth,
        endOfMonth,
        startOfDay,
        tomorrowStart,
      ),
    ]);

    const activityChart = {
      requests: this.fillYearlyChartData(monthlyRequests),
      appointments: this.fillYearlyChartData(monthlyAppointments),
    };

    return {
      stats: {
        investors: investorsCount,
        pendingRequests: pendingRequestsCount,
        pendingAppointments: pendingAppointmentsCount,
        unreadNotifications: unreadNotificationsCount,
      },

      smsDashboard,

      walletBalance,

      activityChart,

      receptionPerformance: receptionPerformance.sort(
        (a, b) => b.stats.monthlyCompleted - a.stats.monthlyCompleted,
      ),

      consultantPerformance: consultantPerformance.sort(
        (a, b) => b.stats.monthlyCompleted - a.stats.monthlyCompleted,
      ),
    };
  }
  async getReceptionDashboard(userId: string) {
    const defaultQuery = {
      limit: 5,
      page: 1,
    };

    const now = DateTime.now().setZone("Asia/Tehran");

    const startDate = now.startOf("month").toUTC().toJSDate();

    const endDate = now.plus({ months: 1 }).startOf("month").toUTC().toJSDate();

    const [
      newRequestsCount,
      myRequestsCount,
      unreadNotificationsCount,
      monthlyCompletedRequests,
      newRequests,
      myRequests,
      notifications,
    ] = await Promise.all([
      this.requestService.countNewRequests(),

      this.requestService.countAssignedRequests(userId),

      this.notificationService.countUnread(userId),

      this.requestService.countMonthlyCompletedRequests(
        userId,
        startDate,
        endDate,
      ),

      this.requestService.getUnassignedPendingRequests(defaultQuery),

      this.requestService.getRequestsAssignedToUser(userId, defaultQuery),

      this.notificationService.getUserNotifications(userId, defaultQuery),
    ]);

    return {
      stats: {
        newRequests: newRequestsCount,
        myRequests: myRequestsCount,
        unreadNotifications: unreadNotificationsCount,
        monthlyCompletedRequests,
      },

      newRequests,

      myRequests,

      notifications,
    };
  }

  async getConsultantDashboard(userId: string) {
    const defaultQuery = {
      limit: 5,
      page: 1,
    };

    const now = DateTime.now().setZone("Asia/Tehran");

    const startOfDay = now.startOf("day").toUTC().toJSDate();
    const endOfDay = now.plus({ days: 1 }).startOf("day").toUTC().toJSDate();

    const startOfMonth = now.startOf("month").toUTC().toJSDate();
    const endOfMonth = now
      .plus({ months: 1 })
      .startOf("month")
      .toUTC()
      .toJSDate();

    const [
      pendingAppointmentsCount,
      todayAppointmentsCount,
      monthlyCompletedAppointments,
      unreadNotificationsCount,
      pendingAppointments,
      todayAppointments,
      todayFollowUps,
      notifications,
    ] = await Promise.all([
      this.appointmentService.countPendingAppointments(),

      this.appointmentService.countTodayApprovedAppointments(
        userId,
        startOfDay,
        endOfDay,
      ),

      this.appointmentService.countMonthlyCompletedAppointments(
        userId,
        startOfMonth,
        endOfMonth,
      ),

      this.notificationService.countUnread(userId),

      this.appointmentService.getPendingAppointments(defaultQuery),

      this.appointmentService.getConsultantAppointments(
        userId,
        startOfDay,
        endOfDay,
        defaultQuery,
      ),

      this.followUpService.getTodayFollowUps(
        userId,
        startOfDay,
        endOfDay,
        defaultQuery,
      ),

      this.notificationService.getUserNotifications(userId, defaultQuery),
    ]);

    return {
      stats: {
        pendingAppointments: pendingAppointmentsCount,
        todayAppointments: todayAppointmentsCount,
        monthlyCompletedAppointments,
        unreadNotifications: unreadNotificationsCount,
      },

      pendingAppointments,
      todayAppointments,
      todayFollowUps,
      notifications,
    };
  }
  private async getSmsDashboardStats() {
    const [smsStats, accountResult] = await Promise.all([
      SmsRecipientLogModel.aggregate([
        {
          $group: {
            _id: null,

            total: { $sum: 1 },

            sent: {
              $sum: {
                $cond: [{ $eq: ["$status", "sent"] }, 1, 0],
              },
            },

            failed: {
              $sum: {
                $cond: [{ $eq: ["$status", "failed"] }, 1, 0],
              },
            },

            queued: {
              $sum: {
                $cond: [{ $eq: ["$status", "queued"] }, 1, 0],
              },
            },

            processing: {
              $sum: {
                $cond: [{ $eq: ["$status", "processing"] }, 1, 0],
              },
            },
          },
        },
      ]),

      this.smsService.getAccountInfo().then(
        (account) => ({ success: true as const, account }),
        () => ({ success: false as const, account: null }),
      ),
    ]);

    const stats = smsStats[0] ?? {
      total: 0,
      sent: 0,
      failed: 0,
      queued: 0,
      processing: 0,
    };

    return {
      stats: {
        total: stats.total,
        sent: stats.sent,
        failed: stats.failed,
        queued: stats.queued,
        processing: stats.processing,
      },

      account: {
        connectionStatus: accountResult.success ? "connected" : "disconnected",

        balance: accountResult.account?.balanceToman ?? null,
        balanceUnit: "تومان",
        expireDate: accountResult.account?.expireDate ?? null,
      },
    };
  }
  private fillYearlyChartData(data: { month: number; count: number }[]) {
    const dataMap = new Map(data.map((item) => [item.month, item.count]));

    return Array.from({ length: 12 }, (_, index) => ({
      month: index + 1,
      count: dataMap.get(index + 1) ?? 0,
    }));
  }

  private getPersianYearBoundaries(now: DateTime): Date[] {
    const { jy } = toJalaali(now.year, now.month, now.day);

    return [
      ...Array.from({ length: 12 }, (_, index) => {
        const { gy, gm, gd } = toGregorian(jy, index + 1, 1);

        return DateTime.fromObject(
          { year: gy, month: gm, day: gd },
          { zone: "Asia/Tehran" },
        )
          .startOf("day")
          .toUTC()
          .toJSDate();
      }),

      (() => {
        const { gy, gm, gd } = toGregorian(jy + 1, 1, 1);

        return DateTime.fromObject(
          { year: gy, month: gm, day: gd },
          { zone: "Asia/Tehran" },
        )
          .startOf("day")
          .toUTC()
          .toJSDate();
      })(),
    ];
  }

  async getSidebarStats() {
    const [pendingRequests, pendingAppointments] = await Promise.all([
      this.requestService.countNewRequests(),
      this.appointmentService.countPendingAppointments(),
    ]);

    return {
      pendingRequests,
      pendingAppointments,
    };
  }
}
