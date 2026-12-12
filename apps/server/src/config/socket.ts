import type { Server as HttpServer } from "http";
import { Server } from "socket.io";
import { logger } from "./logger.js";

const socketLogger = logger.child({
  service: "socket.io",
});

export const createSocketServer = (server: HttpServer) => {
  const io = new Server(server, {
    cors: {
      origin: [
        "http://localhost:4001",
        "http://localhost:4002",
        "https://berelianbg.ir",
        "https://admin.berelianbg.ir",
      ],
      credentials: true,
    },
  });

  // خطاهای لایه Engine.IO، مثل خطای handshake و transport
  io.engine.on("connection_error", (error) => {
    socketLogger.warn(
      {
        code: error.code,
        message: error.message,
        context: error.context,
      },
      "Socket.IO connection error",
    );
  });

  // اتصال Client
  io.on("connection", (socket) => {
    socketLogger.info(
      {
        socketId: socket.id,
        transport: socket.conn.transport.name,
      },
      "Socket client connected",
    );

    // تغییر نوع Transport، مثلاً polling به websocket
    socket.conn.on("upgrade", (transport) => {
      socketLogger.debug(
        {
          socketId: socket.id,
          transport: transport.name,
        },
        "Socket transport upgraded",
      );
    });

    // قطع اتصال Client
    socket.on("disconnect", (reason) => {
      socketLogger.info(
        {
          socketId: socket.id,
          reason,
        },
        "Socket client disconnected",
      );
    });

    // خطای مربوط به Socket همین Client
    socket.on("error", (error) => {
      socketLogger.error(
        {
          socketId: socket.id,
          err: error,
        },
        "Socket client error",
      );
    });
  });

  return io;
};
