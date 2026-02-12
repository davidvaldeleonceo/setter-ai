import { Queue, QueueEvents } from "bullmq";
import { db } from "@/lib/db";
import { webhookLogs } from "@/lib/db/schema";

const connection = {
  host: new URL(process.env.REDIS_URL ?? "redis://localhost:6379").hostname,
  port: parseInt(new URL(process.env.REDIS_URL ?? "redis://localhost:6379").port || "6379"),
};

const defaultJobOptions = {
  attempts: 3,
  backoff: { type: "exponential" as const, delay: 5000 },
};

export const whatsappQueue = new Queue("whatsapp", {
  connection,
  defaultJobOptions,
});
export const aiQueue = new Queue("ai-qualification", {
  connection,
  defaultJobOptions,
});
export const followUpQueue = new Queue("follow-ups", {
  connection,
  defaultJobOptions,
});
export const reminderQueue = new Queue("reminders", {
  connection,
  defaultJobOptions,
});

// Log failed jobs to webhook_logs table
function setupFailedJobHandler(queueName: string) {
  const queueEvents = new QueueEvents(queueName, { connection });
  queueEvents.on("failed", async ({ jobId, failedReason }) => {
    try {
      await db.insert(webhookLogs).values({
        source: `queue:${queueName}`,
        payload: { jobId, failedReason },
        status: "error",
        errorMessage: failedReason,
      });
    } catch (logError) {
      console.error(`Failed to log failed job for ${queueName}:`, logError);
    }
  });
}

setupFailedJobHandler("whatsapp");
setupFailedJobHandler("ai-qualification");
setupFailedJobHandler("follow-ups");
setupFailedJobHandler("reminders");
