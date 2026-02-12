import { pgTable, text, timestamp, boolean, pgEnum, index } from "drizzle-orm/pg-core";
import { createId } from "../utils";
import { teams } from "./teams";
import { leads } from "./leads";

export const conversationStatusEnum = pgEnum("conversation_status", [
  "active",
  "paused",
  "closed",
]);

export const aiModeEnum = pgEnum("ai_mode", [
  "qualification",
  "appointment_booking",
  "nurture",
  "off",
]);

export const conversations = pgTable("conversations", {
  id: text("id").primaryKey().$defaultFn(createId),
  teamId: text("team_id").notNull().references(() => teams.id, { onDelete: "cascade" }),
  leadId: text("lead_id").notNull().references(() => leads.id, { onDelete: "cascade" }),
  status: conversationStatusEnum("status").default("active").notNull(),
  aiEnabled: boolean("ai_enabled").default(true).notNull(),
  aiMode: aiModeEnum("ai_mode").default("qualification").notNull(),
  customerWindowExpiresAt: timestamp("customer_window_expires_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("conversations_team_status_idx").on(table.teamId, table.status),
  index("conversations_lead_id_idx").on(table.leadId),
]);
