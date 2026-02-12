import { pgTable, text, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { createId } from "../utils";
import { teams } from "./teams";

export const qualificationConfigs = pgTable("qualification_configs", {
  id: text("id").primaryKey().$defaultFn(createId),
  teamId: text("team_id").notNull().references(() => teams.id, { onDelete: "cascade" }).unique(),
  aiPersona: text("ai_persona").default("You are a friendly and professional appointment setter.").notNull(),
  greetingTemplate: text("greeting_template").default("Hi {name}! Thanks for your interest. I'd love to learn more about you to see if we can help.").notNull(),
  questions: jsonb("questions").default([]).notNull(),
  qualificationThreshold: integer("qualification_threshold").default(70).notNull(),
  qualifiedMessage: text("qualified_message").default("Great news! Based on our conversation, I think we can really help you. Let me find a time for you to speak with one of our coaches.").notNull(),
  disqualifiedMessage: text("disqualified_message").default("Thank you for your time! While this might not be the right fit right now, I'd like to share some resources that might help you.").notNull(),
  model: text("model").default("gpt-4o-mini").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
