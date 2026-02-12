"use server";

import { db } from "@/lib/db";
import { conversations, messages, leads } from "@/lib/db/schema";
import { eq, and, desc, asc, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod/v4";
import { authorizeTeam } from "@/lib/auth/session";

// --- Schemas ---

const sendMessageSchema = z.object({
  conversationId: z.string(),
  teamId: z.string(),
  leadId: z.string(),
  body: z.string().min(1, "Message body is required"),
  senderType: z.enum(["human", "ai"]).default("human"),
});

const toggleAiSchema = z.object({
  conversationId: z.string(),
  teamId: z.string(),
  aiEnabled: z.boolean(),
});

// --- Queries ---

export async function getConversations(teamId: string) {
  await authorizeTeam(teamId);

  // Use a subquery to get last message per conversation (avoids N+1)
  const lastMessageSubquery = db
    .select({
      conversationId: messages.conversationId,
      body: messages.body,
      senderType: messages.senderType,
      createdAt: messages.createdAt,
      rn: sql<number>`ROW_NUMBER() OVER (PARTITION BY ${messages.conversationId} ORDER BY ${messages.createdAt} DESC)`.as("rn"),
    })
    .from(messages)
    .as("last_msg");

  const convos = await db
    .select({
      id: conversations.id,
      teamId: conversations.teamId,
      leadId: conversations.leadId,
      status: conversations.status,
      aiEnabled: conversations.aiEnabled,
      aiMode: conversations.aiMode,
      customerWindowExpiresAt: conversations.customerWindowExpiresAt,
      createdAt: conversations.createdAt,
      updatedAt: conversations.updatedAt,
      leadName: leads.name,
      leadPhone: leads.phone,
      lastMessageBody: lastMessageSubquery.body,
      lastMessageSenderType: lastMessageSubquery.senderType,
      lastMessageCreatedAt: lastMessageSubquery.createdAt,
    })
    .from(conversations)
    .innerJoin(leads, eq(conversations.leadId, leads.id))
    .leftJoin(
      lastMessageSubquery,
      and(
        eq(lastMessageSubquery.conversationId, conversations.id),
        eq(lastMessageSubquery.rn, 1)
      )
    )
    .where(eq(conversations.teamId, teamId))
    .orderBy(desc(conversations.updatedAt));

  return convos.map((convo) => ({
    id: convo.id,
    teamId: convo.teamId,
    leadId: convo.leadId,
    status: convo.status,
    aiEnabled: convo.aiEnabled,
    aiMode: convo.aiMode,
    customerWindowExpiresAt: convo.customerWindowExpiresAt,
    createdAt: convo.createdAt,
    updatedAt: convo.updatedAt,
    leadName: convo.leadName,
    leadPhone: convo.leadPhone,
    lastMessage: convo.lastMessageBody
      ? {
          body: convo.lastMessageBody,
          senderType: convo.lastMessageSenderType,
          createdAt: convo.lastMessageCreatedAt,
        }
      : null,
  }));
}

export async function getConversation(id: string, teamId: string) {
  await authorizeTeam(teamId);
  const convo = await db
    .select({
      id: conversations.id,
      teamId: conversations.teamId,
      leadId: conversations.leadId,
      status: conversations.status,
      aiEnabled: conversations.aiEnabled,
      aiMode: conversations.aiMode,
      customerWindowExpiresAt: conversations.customerWindowExpiresAt,
      createdAt: conversations.createdAt,
      updatedAt: conversations.updatedAt,
      leadName: leads.name,
      leadPhone: leads.phone,
      leadEmail: leads.email,
      leadStage: leads.stage,
    })
    .from(conversations)
    .innerJoin(leads, eq(conversations.leadId, leads.id))
    .where(and(eq(conversations.id, id), eq(conversations.teamId, teamId)))
    .limit(1);

  return convo[0] ?? null;
}

export async function getMessages(conversationId: string) {
  return db.query.messages.findMany({
    where: eq(messages.conversationId, conversationId),
    orderBy: [asc(messages.createdAt)],
  });
}

// --- Mutations ---

export async function sendMessage(input: z.input<typeof sendMessageSchema>) {
  const data = sendMessageSchema.parse(input);
  await authorizeTeam(data.teamId);

  const [message] = await db
    .insert(messages)
    .values({
      teamId: data.teamId,
      conversationId: data.conversationId,
      leadId: data.leadId,
      direction: "outbound",
      senderType: data.senderType,
      body: data.body,
      deliveryStatus: "pending",
    })
    .returning();

  // Update conversation timestamp
  await db
    .update(conversations)
    .set({ updatedAt: new Date() })
    .where(eq(conversations.id, data.conversationId));

  revalidatePath("/[locale]/conversations", "page");

  return message;
}

export async function toggleAi(input: z.input<typeof toggleAiSchema>) {
  const data = toggleAiSchema.parse(input);
  await authorizeTeam(data.teamId);

  const [convo] = await db
    .update(conversations)
    .set({
      aiEnabled: data.aiEnabled,
      aiMode: data.aiEnabled ? "qualification" : "off",
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(conversations.id, data.conversationId),
        eq(conversations.teamId, data.teamId)
      )
    )
    .returning();

  revalidatePath("/[locale]/conversations", "page");

  return convo;
}

export async function createConversation(teamId: string, leadId: string) {
  await authorizeTeam(teamId);
  // Check if an active conversation already exists
  const existing = await db.query.conversations.findFirst({
    where: and(
      eq(conversations.teamId, teamId),
      eq(conversations.leadId, leadId),
      eq(conversations.status, "active")
    ),
  });

  if (existing) return existing;

  const [convo] = await db
    .insert(conversations)
    .values({
      teamId,
      leadId,
      status: "active",
      aiEnabled: true,
      aiMode: "qualification",
    })
    .returning();

  revalidatePath("/[locale]/conversations", "page");

  return convo;
}

export async function closeConversation(id: string, teamId: string) {
  await authorizeTeam(teamId);
  const [convo] = await db
    .update(conversations)
    .set({ status: "closed", updatedAt: new Date() })
    .where(and(eq(conversations.id, id), eq(conversations.teamId, teamId)))
    .returning();

  revalidatePath("/[locale]/conversations", "page");

  return convo;
}
