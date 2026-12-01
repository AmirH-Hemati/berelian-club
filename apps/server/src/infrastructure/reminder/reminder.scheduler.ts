import { reminderQueue } from "./reminder.queue.js";

export async function registerReminderScheduler() {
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

  console.log("Reminder scheduler registered");
}
