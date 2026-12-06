import { randomUUID } from "node:crypto";

import SmsOutboxModel from "../../models/sms-outbox.model.js";
import { smsQueue } from "./sms.queue.js";

import type { SmsJobData } from "./sms.types.js";

const BATCH_SIZE = 50;
const LOCK_DURATION_MS = 60_000;

const BASE_RETRY_DELAY_MS = 3_000;
const MAX_RETRY_DELAY_MS = 5 * 60_000;

interface ClaimedOutboxEvent {
  _id: string;
  payload: SmsJobData;
  attempts: number;
  lockToken: string;
}

async function claimOutboxEvent(): Promise<ClaimedOutboxEvent | null> {
  const now = new Date();
  const lockToken = randomUUID();

  const event = await SmsOutboxModel.findOneAndUpdate(
    {
      $or: [
        {
          status: "pending",
          nextAttemptAt: { $lte: now },
        },
        {
          status: "processing",
          lockedUntil: { $lte: now },
        },
      ],
    },
    {
      $set: {
        status: "processing",
        lockToken,
        lockedUntil: new Date(now.getTime() + LOCK_DURATION_MS),
      },
      $inc: {
        attempts: 1,
      },
    },
    {
      returnDocument: "after",
      sort: { createdAt: 1 },
    },
  ).lean();

  if (!event) return null;

  return {
    _id: event._id.toString(),
    payload: event.payload as SmsJobData,
    attempts: event.attempts,
    lockToken,
  };
}

async function markAsPublished(event: ClaimedOutboxEvent) {
  const result = await SmsOutboxModel.updateOne(
    {
      _id: event._id,
      status: "processing",
      lockToken: event.lockToken,
    },
    {
      $set: {
        status: "published",
        publishedAt: new Date(),
      },
      $unset: {
        lockToken: 1,
        lockedUntil: 1,
        lastError: 1,
      },
    },
  );

  if (result.modifiedCount !== 1) {
    throw new Error(`Could not mark Outbox event ${event._id} as published`);
  }
}

async function releaseForRetry(event: ClaimedOutboxEvent, error: unknown) {
  const delay = Math.min(
    BASE_RETRY_DELAY_MS * 2 ** Math.max(event.attempts - 1, 0),
    MAX_RETRY_DELAY_MS,
  );

  const message = error instanceof Error ? error.message : String(error);

  await SmsOutboxModel.updateOne(
    {
      _id: event._id,
      status: "processing",
      lockToken: event.lockToken,
    },
    {
      $set: {
        status: "pending",
        nextAttemptAt: new Date(Date.now() + delay),
        lastError: message,
      },
      $unset: {
        lockToken: 1,
        lockedUntil: 1,
      },
    },
  );
}

async function publishOutboxEvent(event: ClaimedOutboxEvent) {
  await smsQueue.add("sms", event.payload, {
    jobId: `sms-outbox-${event._id}`,
  });

  await markAsPublished(event);
}

async function dispatchBatch() {
  let processed = 0;

  while (processed < BATCH_SIZE) {
    const event = await claimOutboxEvent();

    if (!event) break;

    try {
      await publishOutboxEvent(event);
    } catch (error) {
      console.error(`[SMS Outbox] Failed to publish ${event._id}:`, error);

      try {
        await releaseForRetry(event, error);
      } catch (releaseError) {
        console.error(
          `[SMS Outbox] Failed to release ${event._id}:`,
          releaseError,
        );
      }
    }

    processed += 1;
  }

  return processed;
}

export function startSmsOutboxDispatcher(intervalMs = 1_000) {
  let stopped = false;
  let running = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const run = async () => {
    if (stopped || running) return;

    running = true;

    try {
      await dispatchBatch();
    } catch (error) {
      console.error("[SMS Outbox] Dispatcher error:", error);
    } finally {
      running = false;

      if (!stopped) {
        timer = setTimeout(run, intervalMs);
      }
    }
  };

  void run();

  return {
    stop() {
      stopped = true;

      if (timer) {
        clearTimeout(timer);
      }
    },
  };
}
