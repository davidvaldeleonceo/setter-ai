"use server";

import { db } from "@/lib/db";
import { conversations, messages, leads } from "@/lib/db/schema";
import { eq, and, desc, asc } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod/v4";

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
    })
    .from(conversations)
    .innerJoin(leads, eq(conversations.leadId, leads.id))
    .where(eq(conversations.teamId, teamId))
    .orderBy(desc(conversations.updatedAt));

  // Get last message for each conversation
  const withLastMessage = await Promise.all(
    convos.map(async (convo) => {
      const lastMessage = await db.query.messages.findFirst({
        where: eq(messages.conversationId, convo.id),
        orderBy: [desc(messages.createdAt)],
        columns: { body: true, senderType: true, createdAt: true },
      });
      return { ...convo, lastMessage: lastMessage ?? null };
    })
  );

  return withLastMessage;
}

export async function getConversation(id: string, teamId: string) {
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
  const [convo] = await db
    .update(conversations)
    .set({ status: "closed", updatedAt: new Date() })
    .where(and(eq(conversations.id, id), eq(conversations.teamId, teamId)))
    .returning();

  revalidatePath("/[locale]/conversations", "page");

  return convo;
}
