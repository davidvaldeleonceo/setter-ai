"use server";

import { db } from "@/lib/db";
import { followUpLists, followUpListMembers, leads } from "@/lib/db/schema";
import { eq, and, desc, lte, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod/v4";
import { authorizeTeam } from "@/lib/auth/session";

const templateSchema = z.object({
  body: z.string().min(1),
  delayDays: z.number().int().min(0),
});

const createListSchema = z.object({
  teamId: z.string(),
  name: z.string().min(1),
  cadenceDays: z.number().int().min(1).default(7),
  templates: z.array(templateSchema).default([]),
});

const updateListSchema = z.object({
  id: z.string(),
  teamId: z.string(),
  name: z.string().min(1).optional(),
  cadenceDays: z.number().int().min(1).optional(),
  templates: z.array(templateSchema).optional(),
});

// --- Lists ---

export async function getFollowUpLists(teamId: string) {
  await authorizeTeam(teamId);
  return db.query.followUpLists.findMany({
    where: eq(followUpLists.teamId, teamId),
    orderBy: [desc(followUpLists.createdAt)],
  });
}

export async function createFollowUpList(
  input: z.input<typeof createListSchema>
) {
  const data = createListSchema.parse(input);
  await authorizeTeam(data.teamId);

  const [list] = await db
    .insert(followUpLists)
    .values({
      teamId: data.teamId,
      name: data.name,
      cadenceDays: data.cadenceDays,
      templates: data.templates,
    })
    .returning();

  revalidatePath("/[locale]/settings/resources", "page");
  return list;
}

export async function updateFollowUpList(
  input: z.input<typeof updateListSchema>
) {
  const data = updateListSchema.parse(input);
  await authorizeTeam(data.teamId);
  const { id, teamId, ...updates } = data;

  const [list] = await db
    .update(followUpLists)
    .set({ ...updates, updatedAt: new Date() })
    .where(and(eq(followUpLists.id, id), eq(followUpLists.teamId, teamId)))
    .returning();

  revalidatePath("/[locale]/settings/resources", "page");
  return list;
}

export async function deleteFollowUpList(id: string, teamId: string) {
  await authorizeTeam(teamId);
  await db
    .delete(followUpLists)
    .where(and(eq(followUpLists.id, id), eq(followUpLists.teamId, teamId)));
  revalidatePath("/[locale]/settings/resources", "page");
}

// --- Members ---

export async function addLeadToFollowUpList(listId: string, leadId: string) {
  const existing = await db.query.followUpListMembers.findFirst({
    where: and(
      eq(followUpListMembers.listId, listId),
      eq(followUpListMembers.leadId, leadId)
    ),
  });

  if (existing) return existing;

  // Get the list to calculate first follow-up time
  const list = await db.query.followUpLists.findFirst({
    where: eq(followUpLists.id, listId),
    columns: { cadenceDays: true },
  });

  const nextFollowUpAt = new Date();
  nextFollowUpAt.setDate(
    nextFollowUpAt.getDate() + (list?.cadenceDays ?? 7)
  );

  const [member] = await db
    .insert(followUpListMembers)
    .values({
      listId,
      leadId,
      followUpsSent: 0,
      nextFollowUpAt,
    })
    .returning();

  return member;
}

export async function getDueFollowUps() {
  return db
    .select({
      memberId: followUpListMembers.id,
      listId: followUpListMembers.listId,
      leadId: followUpListMembers.leadId,
      followUpsSent: followUpListMembers.followUpsSent,
      listName: followUpLists.name,
      cadenceDays: followUpLists.cadenceDays,
      templates: followUpLists.templates,
      teamId: followUpLists.teamId,
      leadName: leads.name,
      leadPhone: leads.phone,
    })
    .from(followUpListMembers)
    .innerJoin(followUpLists, eq(followUpListMembers.listId, followUpLists.id))
    .innerJoin(leads, eq(followUpListMembers.leadId, leads.id))
    .where(lte(followUpListMembers.nextFollowUpAt, new Date()));
}

export async function markFollowUpSent(memberId: string, cadenceDays: number) {
  const nextFollowUpAt = new Date();
  nextFollowUpAt.setDate(nextFollowUpAt.getDate() + cadenceDays);

  await db
    .update(followUpListMembers)
    .set({
      followUpsSent: sql`${followUpListMembers.followUpsSent} + 1`,
      nextFollowUpAt,
    })
    .where(eq(followUpListMembers.id, memberId));
}
