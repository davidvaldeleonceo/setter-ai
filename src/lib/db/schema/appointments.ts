import { pgTable, text, timestamp, integer, pgEnum, index } from "drizzle-orm/pg-core";
import { createId } from "../utils";
import { teams } from "./teams";
import { leads } from "./leads";

export const appointmentStatusEnum = pgEnum("appointment_status", [
  "scheduled",
  "confirmed",
  "completed",
  "cancelled",
  "no_show",
]);

export const appointments = pgTable("appointments", {
  id: text("id").primaryKey().$defaultFn(createId),
  teamId: text("team_id").notNull().references(() => teams.id, { onDelete: "cascade" }),
  leadId: text("lead_id").notNull().references(() => leads.id, { onDelete: "cascade" }),
  closerId: text("closer_id"),
  scheduledAt: timestamp("scheduled_at").notNull(),
  durationMinutes: integer("duration_minutes").default(30).notNull(),
  status: appointmentStatusEnum("status").default("scheduled").notNull(),
  calendarEventId: text("calendar_event_id"),
  meetingLink: text("meeting_link"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("appointments_team_scheduled_idx").on(table.teamId, table.scheduledAt),
]);
