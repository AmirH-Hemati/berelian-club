import pino from "pino";

const isProduction = process.env.APP_ENV === "production";

export const logger = pino({
  level: isProduction ? "info" : "debug",

  // زمان ثبت Log
  timestamp: pino.stdTimeFunctions.isoTime,

  // اطلاعات خطا و Stack Trace
  serializers: {
    err: pino.stdSerializers.err,
  },

  // جلوگیری از ثبت اطلاعات حساس
  redact: {
    paths: [
      "password",
      "*.password",
      "token",
      "*.token",
      "accessToken",
      "refreshToken",
      "otp",
      "*.otp",
      "authorization",
      "req.headers.authorization",
      "req.headers.cookie",
      "req.headers.x-api-key",
      "res.headers.set-cookie",
      "iban",
      "*.iban",
      "cardNumber",
      "*.cardNumber",
      "nationalCode",
      "*.nationalCode",
    ],
    censor: "[REDACTED]",
  },

  // تنظیمات خروجی
  ...(isProduction
    ? {}
    : {
        transport: {
          target: "pino-pretty",
          options: {
            colorize: true,
            translateTime: "SYS:standard",
            ignore: "pid,hostname",
            singleLine: false,
          },
        },
      }),
});
