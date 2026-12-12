import { pinoHttp } from "pino-http";
import { randomUUID } from "node:crypto";

import { logger } from "../config/logger.js";

export const requestLogger = pinoHttp({
  logger,

  // Generate a unique ID for each request
  genReqId: (_req, res) => {
    const requestId = randomUUID();

    res.setHeader("X-Request-Id", requestId);

    return requestId;
  },

  // Determine log level based on response status
  customLogLevel: (_req, res, err) => {
    if (err || res.statusCode >= 500) {
      return "error";
    }

    if (res.statusCode >= 400) {
      return "warn";
    }

    return "info";
  },

  // Successful request message
  customSuccessMessage: (req, res) => {
    return `${req.method} ${req.url} completed`;
  },

  // Failed request message
  customErrorMessage: (req, res, err) => {
    return `${req.method} ${req.url} failed`;
  },

  // Avoid logging sensitive request data
  serializers: {
    req: (req) => ({
      id: req.id,
      method: req.method,
      url: req.url,
      remoteAddress: req.remoteAddress,
    }),

    res: (res) => ({
      statusCode: res.statusCode,
    }),
  },
});
