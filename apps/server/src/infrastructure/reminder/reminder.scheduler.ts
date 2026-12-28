import { logger } from "../../config/logger.js";
import { reminderQueue } from "./reminder.queue.js";

const schedulerLogger = logger.child({
  service: "reminder-scheduler",
  queue: "reminders",
});

export async function registerReminderScheduler(): Promise<void> {
  const pattern = "0 0 10 * * *";
  const tz = "Asia/Tehran";

  try {
    await reminderQueue.upsertJobScheduler(
      "daily-reminder-scan",
      {
        pattern,
        tz,
      },
      {
        name: "scan-reminders",
        data: {},
      },
    );

    schedulerLogger.info(
      {
        schedulerId: "daily-reminder-scan",
        schedule: pattern,
        timezone: tz,
      },
      "Reminder scheduler registered successfully",
    );
  } catch (error) {
    schedulerLogger.error(
      {
        err: error,
        schedulerId: "daily-reminder-scan",
      },
      "Failed to register reminder scheduler",
    );

    throw error;
  }
}
