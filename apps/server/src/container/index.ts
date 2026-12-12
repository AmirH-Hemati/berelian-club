import type { Server } from "socket.io";

import { logger } from "../config/logger.js";

import { AppointmentService } from "../modules/appointment/appointment.service.js";
import { AuthService } from "../modules/auth/auth.service.js";
import { ConversationService } from "../modules/conversation/conversation.service.js";
import { DashboardService } from "../modules/dashboard/dashboard.service.js";
import { FileService } from "../modules/file/file.service.js";
import { FollowUpService } from "../modules/follow-up/follow-up.service.js";
import { MessageService } from "../modules/message/message.service.js";
import { NotificationService } from "../modules/notification/notification.service.js";
import { RequestService } from "../modules/request/request.service.js";
import { SessionReportService } from "../modules/session-report/session-report.service.js";
import { setupSocketGateway } from "../modules/socket/socket.gateway.js";
import { SocketService } from "../modules/socket/socket.service.js";
import { TokenService } from "../modules/token/TokenService.js";
import { UserService } from "../modules/user/user.service.js";
import { UserFileService } from "../modules/userFile/userFile.service.js";
import { OtpService } from "../modules/verification/verification.service.js";
import { PermissionService } from "../modules/permission/permission.service.js";
import ContractService from "../modules/contract/contract.service.js";
import { SmsTemplateService } from "../modules/sms-templates/sms-template.service.js";
import { SmsCampaignService } from "../modules/sms-campaigns/sms-campaign.service.js";
import { UserBankService } from "../modules/bank/userBank.service.js";

import { SmsService } from "../services/sms/sms.service.js";
import { BankInquiryService } from "../services/bankInquiry/bankInquiry.service.js";

import { smsQueue } from "../infrastructure/sms/sms.queue.js";
import { createNotificationWorker } from "../infrastructure/queues/notification.worker.js";
import { createSmsWorker } from "../infrastructure/sms/sms.worker.js";
import { startSmsOutboxDispatcher } from "../infrastructure/sms/sms-outbox.dispatcher.js";
import { registerReminderScheduler } from "../infrastructure/reminder/reminder.scheduler.js";
import { createReminderWorker } from "../infrastructure/reminder/reminder.worker.js";

const containerLogger = logger.child({
  module: "container",
});

// --------------------------------------------------
// Core services
// --------------------------------------------------

export const SmsProvider = new SmsService();

export const bankInquiryService = new BankInquiryService();

const otpService = new OtpService(SmsProvider);

export const tokenService = new TokenService();

export const authService = new AuthService(otpService, tokenService);

// --------------------------------------------------
// Business services
// --------------------------------------------------

export const permissionService = new PermissionService();

export const contractService = new ContractService();

export const userBankService = new UserBankService(bankInquiryService);

export const userService = new UserService(
  permissionService,
  contractService,
  userBankService,
);

export const conversationService = new ConversationService();

export const followUpService = new FollowUpService();

export const sessionReportService = new SessionReportService(followUpService);

export const smsTemplateService = new SmsTemplateService();

export const smsCampaignService = new SmsCampaignService(userService, smsQueue);

// --------------------------------------------------
// Socket-dependent services
// --------------------------------------------------

export let notificationService: NotificationService;

export let socketService: SocketService;

export let messageService: MessageService;

export let appointmentService: AppointmentService;

export let requestService: RequestService;

export let fileService: FileService;

export let userFileService: UserFileService;

export let dashboardService: DashboardService;

// --------------------------------------------------
// Background workers and dispatchers
// --------------------------------------------------

export let notificationWorker:
  ReturnType<typeof createNotificationWorker> | undefined;

export let smsWorker: ReturnType<typeof createSmsWorker> | undefined;

export let reminderWorker: ReturnType<typeof createReminderWorker> | undefined;

let smsOutboxDispatcher:
  ReturnType<typeof startSmsOutboxDispatcher> | undefined;

// --------------------------------------------------
// Initialization state
// --------------------------------------------------

let initializationPromise: Promise<void> | undefined;

// --------------------------------------------------
// Initialize application services
// --------------------------------------------------

export function initializeSocketServices(io: Server): Promise<void> {
  if (initializationPromise) {
    return initializationPromise;
  }

  initializationPromise = (async () => {
    containerLogger.info("Initializing application services");

    try {
      // 1. Socket service
      socketService = new SocketService(io);

      // 2. Notification service
      notificationService = new NotificationService(socketService);

      // 3. Message service
      messageService = new MessageService(conversationService, socketService);

      // 4. Appointment service
      appointmentService = new AppointmentService(
        notificationService,
        sessionReportService,
        userService,
      );

      // 5. Request service
      requestService = new RequestService(
        notificationService,
        conversationService,
        messageService,
        userService,
      );

      // 6. File services
      fileService = new FileService();

      userFileService = new UserFileService(fileService, notificationService);

      // 7. Dashboard service
      dashboardService = new DashboardService(
        userService,
        requestService,
        notificationService,
        appointmentService,
        followUpService,
        SmsProvider,
        bankInquiryService,
      );

      // 8. Register Socket.IO gateway
      setupSocketGateway(io, socketService);

      // 9. Create Notification Worker
      notificationWorker = createNotificationWorker({
        notificationService,
      });

      // 10. Create SMS Worker
      smsWorker = createSmsWorker();

      // 11. Create Reminder Worker
      reminderWorker = createReminderWorker();

      // 12. Start SMS Outbox Dispatcher
      smsOutboxDispatcher = startSmsOutboxDispatcher(1_000);

      // 13. Register Reminder Scheduler
      await registerReminderScheduler();

      containerLogger.info("Application services initialized successfully");
    } catch (error) {
      containerLogger.fatal(
        {
          err: error,
        },
        "Application services initialization failed",
      );

      throw error;
    }
  })();

  return initializationPromise;
}

// --------------------------------------------------
// Existing SMS shutdown function
// --------------------------------------------------

export async function shutdownSmsServices(): Promise<void> {
  smsOutboxDispatcher?.stop();
  smsOutboxDispatcher = undefined;

  if (smsWorker) {
    await smsWorker.close();
    smsWorker = undefined;
  }
}
