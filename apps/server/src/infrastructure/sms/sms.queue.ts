import { Queue } from "bullmq";
import type { SmsJobData } from "./sms.types.js";
import { redisQueueConnection } from "../queues/redis-queue.connection.js";


export const SMS_QUEUE_NAME = "sms";

export const smsQueue = new Queue<SmsJobData>(SMS_QUEUE_NAME, {
  connection: redisQueueConnection,

  defaultJobOptions: {
    attempts: 3,

    backoff: {
      type: "exponential",
      delay: 3000,
    },

    removeOnComplete: {
      count: 1000,
    },

    removeOnFail: {
      count: 5000,
    },
  },
});
