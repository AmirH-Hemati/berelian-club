import { Worker } from "bullmq";

import type {
  SendNotificationJobData,
  NotificationJobName,
} from "./notification.types.js";

import { redisQueueConnection } from "./redis-queue.connection.js";

import type { NotificationService } from "../../modules/notification/notification.service.js";
import { attachWorkerLogger } from "../../utils/workerLogger.js";

const NOTIFICATION_QUEUE_NAME = "notifications";

type Dependencies = {
  notificationService: NotificationService;
};

export function createNotificationWorker({
  notificationService,
}: Dependencies) {
  const worker = new Worker<SendNotificationJobData, void, NotificationJobName>(
    NOTIFICATION_QUEUE_NAME,

    async (job) => {
      await notificationService.send(job.data);
    },

    {
      connection: redisQueueConnection,
      concurrency: 5,
    },
  );

  // ثبت رویدادهای Worker با Pino
  attachWorkerLogger(worker, NOTIFICATION_QUEUE_NAME);

  return worker;
}
