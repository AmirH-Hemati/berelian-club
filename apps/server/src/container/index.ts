import type { Server } from "socket.io";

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
import { SmsService } from "../services/sms/sms.service.js";
import { PermissionService } from "../modules/permission/permission.service.js";
import ContractService from "../modules/contract/contract.service.js";
import { SmsTemplateService } from "../modules/sms-templates/sms-template.service.js";
import { SmsCampaignService } from "../modules/sms-campaigns/sms-campaign.service.js";
import { smsQueue } from "../infrastructure/sms/sms.queue.js";
import { createNotificationWorker } from "../infrastructure/queues/notification.worker.js";
import { createSmsWorker } from "../infrastructure/sms/sms.worker.js";
import { registerReminderScheduler } from "../infrastructure/reminder/reminder.scheduler.js";

import "../infrastructure/reminder/reminder.worker.js";
import { UserBankService } from "../modules/bank/userBank.service.js";
import { BankInquiryService } from "../services/bankInquiry/bankInquiry.service.js";
import { startSmsOutboxDispatcher } from "../infrastructure/sms/sms-outbox.dispatcher.js";

export const SmsProvider = new SmsService();
export const bankInquiryService = new BankInquiryService();
const otpService = new OtpService(SmsProvider);

export const tokenService = new TokenService();
export const authService = new AuthService(otpService, tokenService);

export const permissionService = new PermissionService();
export const contractService = new ContractService();
export const userBankService = new UserBankService(bankInquiryService);

export const userService = new UserService(
  permissionService,
  contractService,
  userBankService,
);

export const conversationService = new ConversationService();

export let notificationService: NotificationService;
export let socketService: SocketService;
export let messageService: MessageService;

export let appointmentService: AppointmentService;
export let requestService: RequestService;

export let fileService: FileService;
export let userFileService: UserFileService;

export let dashboardService: DashboardService;

let smsOutboxDispatcher:
  ReturnType<typeof startSmsOutboxDispatcher> | undefined;

let smsWorker: ReturnType<typeof createSmsWorker> | undefined;

export const followUpService = new FollowUpService();
export const sessionReportService = new SessionReportService(followUpService);

export const smsTemplateService = new SmsTemplateService();

export const smsCampaignService = new SmsCampaignService(userService, smsQueue);

export const initializeSocketServices = async (io: Server) => {
  socketService = new SocketService(io);

  notificationService = new NotificationService(socketService);

  messageService = new MessageService(conversationService, socketService);

  appointmentService = new AppointmentService(
    notificationService,
    sessionReportService,
    userService,
  );
  requestService = new RequestService(
    notificationService,
    conversationService,
    messageService,
    userService,
  );

  fileService = new FileService();

  userFileService = new UserFileService(fileService, notificationService);

  dashboardService = new DashboardService(
    userService,
    requestService,
    notificationService,
    appointmentService,
    followUpService,
    SmsProvider,
    bankInquiryService,
  );

  setupSocketGateway(io, socketService);

  createNotificationWorker({
    notificationService,
  });

  smsWorker = createSmsWorker();

  smsOutboxDispatcher = startSmsOutboxDispatcher(1_000);

  await registerReminderScheduler();
};

export async function shutdownSmsServices() {
  smsOutboxDispatcher?.stop();
  smsOutboxDispatcher = undefined;

  if (smsWorker) {
    await smsWorker.close();
    smsWorker = undefined;
  }
}
