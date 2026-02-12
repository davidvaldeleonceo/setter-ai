import { pgTable, text, timestamp, jsonb, pgEnum } from "drizzle-orm/pg-core";
import { createId } from "../utils";

export const webhookStatusEnum = pgEnum("webhook_status", [
  "success",
  "error",
  "ignored",
]);

export const webhookLogs = pgTable("webhook_logs", {
  id: text("id").primaryKey().$defaultFn(createId),
  source: text("source").notNull(),
  payload: jsonb("payload").notNull(),
  status: webhookStatusEnum("status").default("success").notNull(),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
