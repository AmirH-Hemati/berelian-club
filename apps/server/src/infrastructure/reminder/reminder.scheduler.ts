import { logger } from "../../config/logger.js";
import { reminderQueue } from "./reminder.queue.js";


const schedulerLogger = logger.child({
  service: "reminder-scheduler",
  queue: "reminders",
});

export async function registerReminderScheduler(): Promise<void> {
  try {
    await reminderQueue.upsertJobScheduler(
      "daily-reminder-scan",
      {
        pattern: "0 8 * * *",
        tz: "Asia/Tehran",
      },
      {
        name: "scan-reminders",
        data: {},
      },
    );

    schedulerLogger.info(
      {
        schedulerId: "daily-reminder-scan",
        schedule: "0 8 * * *",
        timezone: "Asia/Tehran",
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
