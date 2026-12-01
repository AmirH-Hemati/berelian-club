import { Queue } from "bullmq";
import { redisQueueConnection } from "../queues/redis-queue.connection.js";

export const REMINDER_QUEUE_NAME = "reminders";

export const reminderQueue = new Queue(REMINDER_QUEUE_NAME, {
  connection: redisQueueConnection,
});
