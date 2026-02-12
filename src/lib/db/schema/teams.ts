import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { createId } from "../utils";

export const teams = pgTable("teams", {
  id: text("id").primaryKey().$defaultFn(createId),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  whatsappPhoneNumberId: text("whatsapp_phone_number_id"),
  whatsappApiKey: text("whatsapp_api_key"),
  timezone: text("timezone").default("UTC").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
