import { pgTable, text, timestamp, jsonb, pgEnum, index } from "drizzle-orm/pg-core";
import { createId } from "../utils";
import { teams } from "./teams";

export const formProviderEnum = pgEnum("form_provider", [
  "tally",
  "typeform",
  "google_forms",
  "jotform",
]);

export const formIntegrations = pgTable("form_integrations", {
  id: text("id").primaryKey().$defaultFn(createId),
  teamId: text("team_id").notNull().references(() => teams.id, { onDelete: "cascade" }),
  provider: formProviderEnum("provider").notNull(),
  webhookSecret: text("webhook_secret"),
  fieldMapping: jsonb("field_mapping").default({}).notNull(),
  label: text("label"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("form_integrations_team_id_idx").on(table.teamId),
]);
