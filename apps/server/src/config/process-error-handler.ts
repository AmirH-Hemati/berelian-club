import { logger } from "./logger.js";

const processLogger = logger.child({
  service: "process",
});

export function registerProcessErrorHandlers() {
  process.on("unhandledRejection", (reason) => {
    processLogger.fatal(
      {
        reason,
      },
      "Unhandled Promise rejection",
    );

    // اجازه نمی‌دهیم برنامه با وضعیت نامشخص ادامه دهد.
    process.exitCode = 1;
    process.exit(1);
  });

  process.on("uncaughtException", (error) => {
    processLogger.fatal(
      {
        err: error,
      },
      "Uncaught exception",
    );

    // خطای پیش‌بینی‌نشده ممکن است وضعیت حافظه یا برنامه را خراب کرده باشد.
    process.exit(1);
  });
}
