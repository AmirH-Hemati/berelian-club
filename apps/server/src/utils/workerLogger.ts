import type { Worker, Job } from "bullmq";
import { logger } from "../config/logger.js";


export function attachWorkerLogger<
  DataType = any,
  ResultType = any,
  NameType extends string = string,
>(worker: Worker<DataType, ResultType, NameType>, queueName: string) {
  const workerLogger = logger.child({
    queue: queueName,
  });

  worker.on("ready", () => {
    workerLogger.info("Worker is ready");
  });

  worker.on("completed", (job: Job<DataType, ResultType, NameType>) => {
    workerLogger.info(
      {
        jobId: job.id,
        jobName: job.name,
        attemptsMade: job.attemptsMade,
        duration:
          job.processedOn && job.finishedOn
            ? job.finishedOn - job.processedOn
            : undefined,
      },
      "Job completed successfully",
    );
  });

  worker.on(
    "failed",
    (job: Job<DataType, ResultType, NameType> | undefined, error: Error) => {
      workerLogger.error(
        {
          jobId: job?.id,
          jobName: job?.name,
          attemptsMade: job?.attemptsMade,
          error,
        },
        "Job failed",
      );
    },
  );

  worker.on("error", (error: Error) => {
    workerLogger.error({ error }, "Worker encountered an error");
  });

  worker.on("closed", () => {
    workerLogger.info("Worker closed");
  });
}
