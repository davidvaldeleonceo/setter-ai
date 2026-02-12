import { pgTable, text, timestamp, pgEnum, index } from "drizzle-orm/pg-core";
import { createId } from "../utils";
import { teams } from "./teams";
import { conversations } from "./conversations";
import { leads } from "./leads";

export const messageDirectionEnum = pgEnum("message_direction", ["inbound", "outbound"]);

export const senderTypeEnum = pgEnum("sender_type", ["lead", "ai", "human"]);

export const deliveryStatusEnum = pgEnum("delivery_status", [
  "pending",
  "sent",
  "delivered",
  "read",
  "failed",
]);

export const messages = pgTable("messages", {
  id: text("id").primaryKey().$defaultFn(createId),
  teamId: text("team_id").notNull().references(() => teams.id, { onDelete: "cascade" }),
  conversationId: text("conversation_id").notNull().references(() => conversations.id, { onDelete: "cascade" }),
  leadId: text("lead_id").notNull().references(() => leads.id, { onDelete: "cascade" }),
  direction: messageDirectionEnum("direction").notNull(),
  senderType: senderTypeEnum("sender_type").notNull(),
  body: text("body").notNull(),
  deliveryStatus: deliveryStatusEnum("delivery_status").default("pending").notNull(),
  whatsappMessageId: text("whatsapp_message_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("messages_conversation_created_idx").on(table.conversationId, table.createdAt),
]);
