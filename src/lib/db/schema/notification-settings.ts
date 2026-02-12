import { pgTable, text, timestamp, jsonb, pgEnum, index } from "drizzle-orm/pg-core";
import { createId } from "../utils";
import { teams } from "./teams";

export const notificationEventEnum = pgEnum("notification_event", [
  "lead_created",
  "lead_qualified",
  "lead_disqualified",
  "appointment_scheduled",
  "appointment_cancelled",
  "human_takeover_requested",
]);

export const notificationSettings = pgTable("notification_settings", {
  id: text("id").primaryKey().$defaultFn(createId),
  teamId: text("team_id").notNull().references(() => teams.id, { onDelete: "cascade" }),
  channel: text("channel").notNull(),
  event: notificationEventEnum("event").notNull(),
  config: jsonb("config").default({}).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("notification_settings_team_id_idx").on(table.teamId),
]);
