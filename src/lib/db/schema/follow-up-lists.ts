import { pgTable, text, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { createId } from "../utils";
import { teams } from "./teams";
import { leads } from "./leads";

export const followUpLists = pgTable("follow_up_lists", {
  id: text("id").primaryKey().$defaultFn(createId),
  teamId: text("team_id").notNull().references(() => teams.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  cadenceDays: integer("cadence_days").default(7).notNull(),
  templates: jsonb("templates").default([]).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const followUpListMembers = pgTable("follow_up_list_members", {
  id: text("id").primaryKey().$defaultFn(createId),
  listId: text("list_id").notNull().references(() => followUpLists.id, { onDelete: "cascade" }),
  leadId: text("lead_id").notNull().references(() => leads.id, { onDelete: "cascade" }),
  followUpsSent: integer("follow_ups_sent").default(0).notNull(),
  nextFollowUpAt: timestamp("next_follow_up_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
