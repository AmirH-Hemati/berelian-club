import { Redis } from "ioredis";

export const redisQueueConnection = new Redis({
  host: "127.0.0.1",
  port: 6379,
  maxRetriesPerRequest: null,
});
redisQueueConnection.on("connect", () => {
  console.log("BullMQ Redis Connected!");
});

redisQueueConnection.on("error", (error) => {
  console.error("BullMQ Redis Error:", error);
});
