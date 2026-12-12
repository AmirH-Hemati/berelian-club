import "dotenv/config.js";

import http from "http";

import app from "./app.js";

import { registerProcessErrorHandlers } from "./config/process-error-handler.js";

import { createSocketServer } from "./config/socket.js";
import { initializeSocketServices } from "./container/index.js";

import { seedPermissions } from "./modules/permission/permission.seed.js";
import { logger } from "./config/logger.js";
import { connectDatabase } from "./config/mongoose.js";

const server = http.createServer(app);

const serverLogger = logger.child({
  service: "http-server",
});

const port = Number(process.env.PORT) || 5000;

async function startServer() {
  // 1) ثبت خطاهای سراسری Node.js
  registerProcessErrorHandlers();

  // 2) اتصال به MongoDB
  await connectDatabase();

  // 3) اجرای Seed بعد از اتصال موفق دیتابیس
  await seedPermissions();

  // 4) ساخت Socket.IO Server
  const io = createSocketServer(server);

  // 5) مقداردهی سرویس‌های Socket.IO
  await initializeSocketServices(io);

  // 6) شروع HTTP Server
  server.listen(port, () => {
    serverLogger.info(
      {
        port,
        environment: process.env.APP_ENV,
      },
      "HTTP server started successfully",
    );
  });

  server.on("error", (error) => {
    serverLogger.fatal({ err: error }, "HTTP server error");
  });
}

startServer().catch((error) => {
  serverLogger.fatal({ err: error }, "Application startup failed");

  process.exit(1);
});
