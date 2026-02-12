import { pgTable, text, timestamp, integer, jsonb, pgEnum, index } from "drizzle-orm/pg-core";
import { createId } from "../utils";
import { teams } from "./teams";

export const leadSourceEnum = pgEnum("lead_source", [
  "tally",
  "typeform",
  "google_forms",
  "jotform",
  "manual",
  "api",
]);

export const leadStageEnum = pgEnum("lead_stage", [
  "new",
  "contacted",
  "qualifying",
  "qualified",
  "appointment_scheduled",
  "disqualified",
]);

export const leads = pgTable("leads", {
  id: text("id").primaryKey().$defaultFn(createId),
  teamId: text("team_id").notNull().references(() => teams.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  source: leadSourceEnum("source").default("manual").notNull(),
  stage: leadStageEnum("stage").default("new").notNull(),
  assignedSetterId: text("assigned_setter_id"),
  assignedCloserId: text("assigned_closer_id"),
  qualificationScore: integer("qualification_score"),
  formData: jsonb("form_data"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("leads_team_id_idx").on(table.teamId),
  index("leads_team_phone_idx").on(table.teamId, table.phone),
  index("leads_stage_idx").on(table.stage),
]);
