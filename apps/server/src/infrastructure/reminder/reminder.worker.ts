import { Worker } from "bullmq";

import { REMINDER_QUEUE_NAME } from "./reminder.queue.js";
import { redisQueueConnection } from "../queues/redis-queue.connection.js";
import BirthdayReminder from "../../services/reminder/BirthdayReminder.js";

export const reminderWorker = new Worker(
  REMINDER_QUEUE_NAME,

  async (job) => {
    if (job.name !== "scan-reminders") {
      return;
    }

    const today = new Date();

    console.log(`Running reminders - ${today.toLocaleString("fa-IR")}`);

    const results = await Promise.allSettled([
      BirthdayReminder.run(new Date(today)),
      //   ContractStartReminder.run(new Date(today)),
      //   ContractExpiryReminder.run(new Date(today)),
    ]);

    results.forEach((result) => {
      if (result.status === "rejected") {
        console.error("Reminder failed:", result.reason);
      }
    });
  },

  {
    connection: redisQueueConnection,
    concurrency: 1,
  },
);

reminderWorker.on("completed", (job) => {
  console.log(`Reminder scan completed: ${job.id}`);
});

reminderWorker.on("failed", (job, error) => {
  console.error(`Reminder scan failed: ${job?.id}`, error.message);
});

reminderWorker.on("error", (error) => {
  console.error("Reminder worker error:", error);
});
