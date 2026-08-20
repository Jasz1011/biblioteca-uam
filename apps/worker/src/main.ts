import { Worker } from "bullmq";
import { Redis } from "ioredis";
import { createLogger } from "@biblioteca-uam/observability";
import { queueNames } from "./queues.js";

const logger = createLogger("worker");
const connection = new Redis(process.env.REDIS_URL ?? "redis://localhost:6379", {
  maxRetriesPerRequest: null
});

const workers = queueNames.map(
  (queueName) =>
    new Worker(
      queueName,
      async (job) => {
        logger.info({ queueName, jobId: job.id, operation: job.name }, "job started");
        return { acknowledged: true, handledAt: new Date().toISOString() };
      },
      { connection, concurrency: 2, lockDuration: 30_000 }
    )
);

for (const worker of workers) {
  worker.on("failed", (job, error) =>
    logger.error({ queueName: worker.name, jobId: job?.id, error: error.message }, "job failed")
  );
}

async function shutdown(signal: string): Promise<void> {
  logger.info({ signal }, "worker shutting down");
  await Promise.all(workers.map((worker) => worker.close()));
  await connection.quit();
}

process.once("SIGINT", () => void shutdown("SIGINT"));
process.once("SIGTERM", () => void shutdown("SIGTERM"));
logger.info({ queues: queueNames }, "worker ready");
