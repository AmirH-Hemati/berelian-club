import { Worker } from "bullmq";

import { REMINDER_QUEUE_NAME } from "./reminder.queue.js";
import { reminderQueue } from "./reminder.queue.js";
import { redisQueueConnection } from "../queues/redis-queue.connection.js";
import { reminderRegistry } from "./reminder.registry.js";

function isReminderType(value: keyof typeof reminderRegistry) {
  return value in reminderRegistry;
}
function getTehranDateKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export const reminderWorker = new Worker(
  REMINDER_QUEUE_NAME,

  async (job) => {
    // 1) scan: fan-out به jobهای جدا
    if (job.name === "scan-reminders") {
      const today = new Date();
      const dateKey = getTehranDateKey(today);
      console.log(
        `Running reminders - ${today.toLocaleString("fa-IR")} (${dateKey})`,
      );

      const jobs = Object.entries(reminderRegistry).map(
        ([type, { retry }]) => ({
          name: `reminder:${type}`,
          data: { date: today.toISOString(), type },
          opts: {
            jobId: `reminder-${type}-${dateKey}`,
            attempts: retry.attempts,
            backoff: retry.backoff,
          },
        }),
      );

      await reminderQueue.addBulk(jobs);
      return { queued: jobs.length };
    }

    // 2) run: اجرای یک reminder مشخص
    if (job.name.startsWith("reminder:")) {
      const type = job.name.slice(
        "reminder:".length,
      ) as keyof typeof reminderRegistry;

      if (!isReminderType(type)) {
        throw new Error(`Unknown reminder type: ${type}`);
      }

      const date = new Date(job.data.date);
      if (isNaN(date.getTime())) {
        throw new Error(`Invalid date in job ${job.id}: ${job.data.date}`);
      }

      // throw می‌کنه تا BullMQ retry کنه
      return await reminderRegistry[type].handler.run(date);
    }

    throw new Error(`Unknown job name: ${job.name}`);
  },

  {
    connection: redisQueueConnection,
    concurrency: 3, // چند reminder همزمان
  },
);

/* -------------------------------------------------------------------------- */
/*                                   events                                   */
/* -------------------------------------------------------------------------- */

reminderWorker.on("completed", (job) => {
  console.log(`Reminder job completed: ${job.name} (${job.id})`);
});

reminderWorker.on("failed", (job, error) => {
  console.error(
    `Reminder job failed: ${job?.name} (${job?.id})`,
    error.message,
  );
});

reminderWorker.on("error", (error) => {
  console.error("Reminder worker error:", error);
});
