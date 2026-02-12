import { Queue } from "bullmq";

const connection = {
  host: new URL(process.env.REDIS_URL ?? "redis://localhost:6379").hostname,
  port: parseInt(new URL(process.env.REDIS_URL ?? "redis://localhost:6379").port || "6379"),
};

export const whatsappQueue = new Queue("whatsapp", { connection });
export const aiQueue = new Queue("ai-qualification", { connection });
export const followUpQueue = new Queue("follow-ups", { connection });
export const reminderQueue = new Queue("reminders", { connection });
