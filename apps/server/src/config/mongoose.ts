import mongoose from "mongoose";
import { logger } from "./logger.js";

const databaseLogger = logger.child({
  service: "mongodb",
});

export function getDatabaseUri(): string {
  const appEnv = process.env.APP_ENV;

  if (appEnv === "development") {
    const uri = process.env.DATABASE_URI;

    if (!uri) {
      throw new Error("DATABASE_URI is not defined");
    }

    return uri;
  }

  if (appEnv === "production") {
    const uri = process.env.DATABASE_URI_PRODUCTION;
    const password = process.env.DATABASE_PASSWORD_PRODUCTION;

    if (!uri || !password) {
      throw new Error("Production database environment variables are missing");
    }

    return uri.replace("<db_password>", password);
  }

  throw new Error(`Unsupported APP_ENV: ${appEnv}`);
}

export function registerDatabaseEvents() {
  mongoose.connection.on("connected", () => {
    databaseLogger.info("MongoDB connected");
  });

  mongoose.connection.on("disconnected", () => {
    databaseLogger.warn("MongoDB disconnected");
  });

  mongoose.connection.on("reconnected", () => {
    databaseLogger.info("MongoDB reconnected");
  });

  mongoose.connection.on("error", (error) => {
    databaseLogger.error({ err: error }, "MongoDB connection error");
  });

  mongoose.connection.on("close", () => {
    databaseLogger.warn("MongoDB connection closed");
  });
}

export async function connectDatabase() {
  const uri = getDatabaseUri();

  registerDatabaseEvents();

  try {
    await mongoose.connect(uri);

    databaseLogger.info("MongoDB initial connection established");
  } catch (error) {
    databaseLogger.fatal({ err: error }, "MongoDB initial connection failed");

    throw error;
  }
}
