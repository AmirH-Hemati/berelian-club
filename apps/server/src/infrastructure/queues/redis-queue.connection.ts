import { Redis } from "ioredis";
import { logger } from "../../config/logger.js";

const redisLogger = logger.child({
  service: "redis",
  connection: "bullmq",
});

export const redisQueueConnection = new Redis({
  host: "127.0.0.1",
  port: 6379,
  maxRetriesPerRequest: null,
});

redisQueueConnection.on("connect", () => {
  redisLogger.info("Redis connection established");
});

redisQueueConnection.on("ready", () => {
  redisLogger.info("Redis is ready to accept commands");
});

redisQueueConnection.on("reconnecting", (delay: number) => {
  redisLogger.warn({ retryDelay: delay }, "Redis reconnecting");
});

redisQueueConnection.on("close", () => {
  redisLogger.warn("Redis connection closed");
});

redisQueueConnection.on("end", () => {
  redisLogger.error("Redis connection ended; no more reconnection attempts");
});

redisQueueConnection.on("error", (error: Error) => {
  redisLogger.error({ err: error }, "Redis connection error");
});
