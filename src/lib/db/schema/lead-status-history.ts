import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { createId } from "../utils";
import { leads } from "./leads";

export const leadStatusHistory = pgTable("lead_status_history", {
  id: text("id").primaryKey().$defaultFn(createId),
  leadId: text("lead_id").notNull().references(() => leads.id, { onDelete: "cascade" }),
  fromStatus: text("from_status"),
  toStatus: text("to_status").notNull(),
  changedBy: text("changed_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
