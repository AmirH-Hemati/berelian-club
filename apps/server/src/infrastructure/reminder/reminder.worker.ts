import { Worker, UnrecoverableError } from "bullmq";

import { REMINDER_QUEUE_NAME, reminderQueue } from "./reminder.queue.js";

import { redisQueueConnection } from "../queues/redis-queue.connection.js";
import { reminderRegistry } from "./reminder.registry.js";

import { attachWorkerLogger } from "../../utils/workerLogger.js";
import { logger } from "../../config/logger.js";

const reminderLogger = logger.child({
  queue: REMINDER_QUEUE_NAME,
});

function isReminderType(value: string): value is keyof typeof reminderRegistry {
  return Object.prototype.hasOwnProperty.call(reminderRegistry, value);
}

function getTehranDateKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function createReminderWorker() {
  const worker = new Worker(
    REMINDER_QUEUE_NAME,

    async (job) => {
      // 1. Scan: ساخت Jobهای جداگانه برای Reminderها
      if (job.name === "scan-reminders") {
        const today = new Date();
        const dateKey = getTehranDateKey(today);

        reminderLogger.info(
          {
            jobId: job.id,
            dateKey,
            date: today.toISOString(),
          },
          "Reminder scan started",
        );

        const jobs = Object.entries(reminderRegistry).map(
          ([type, { retry }]) => ({
            name: `reminder:${type}`,

            data: {
              date: today.toISOString(),
              type,
            },

            opts: {
              jobId: `reminder-${type}-${dateKey}`,
              attempts: retry.attempts,
              backoff: retry.backoff,
            },
          }),
        );

        await reminderQueue.addBulk(jobs);

        reminderLogger.info(
          {
            jobId: job.id,
            dateKey,
            queuedCount: jobs.length,
            reminderTypes: jobs.map((item) => item.name),
          },
          "Reminder scan completed and jobs queued",
        );

        return {
          queued: jobs.length,
          dateKey,
        };
      }

      // 2. Run: اجرای یک Reminder مشخص
      if (job.name.startsWith("reminder:")) {
        const type = job.name.slice("reminder:".length);

        if (!isReminderType(type)) {
          throw new UnrecoverableError(`Unknown reminder type: ${type}`);
        }

        const date = new Date(job.data.date);

        if (Number.isNaN(date.getTime())) {
          throw new UnrecoverableError(`Invalid date in job ${job.id}`);
        }

        reminderLogger.info(
          {
            jobId: job.id,
            type,
            date: date.toISOString(),
            dateKey: getTehranDateKey(date),
          },
          "Reminder started",
        );

        const result = await reminderRegistry[type].handler.run(date);

        reminderLogger.info(
          {
            jobId: job.id,
            type,
            result,
          },
          "Reminder completed",
        );

        return result;
      }

      throw new UnrecoverableError(`Unknown reminder job name: ${job.name}`);
    },

    {
      connection: redisQueueConnection,
      concurrency: 3,
    },
  );

  attachWorkerLogger(worker, REMINDER_QUEUE_NAME);

  reminderLogger.info("Reminder worker instance created");

  return worker;
}
