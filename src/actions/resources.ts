"use server";

import { db } from "@/lib/db";
import { resources } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod/v4";
import { authorizeTeam } from "@/lib/auth/session";

const createResourceSchema = z.object({
  teamId: z.string(),
  title: z.string().min(1),
  url: z.string().url(),
  description: z.string().optional(),
  triggerReasons: z.array(z.string()).default([]),
});

const updateResourceSchema = z.object({
  id: z.string(),
  teamId: z.string(),
  title: z.string().min(1).optional(),
  url: z.string().url().optional(),
  description: z.string().nullable().optional(),
  triggerReasons: z.array(z.string()).optional(),
});

export async function getResources(teamId: string) {
  await authorizeTeam(teamId);
  return db.query.resources.findMany({
    where: eq(resources.teamId, teamId),
    orderBy: [desc(resources.createdAt)],
  });
}

export async function createResource(
  input: z.input<typeof createResourceSchema>
) {
  const data = createResourceSchema.parse(input);
  await authorizeTeam(data.teamId);

  const [resource] = await db
    .insert(resources)
    .values({
      teamId: data.teamId,
      title: data.title,
      url: data.url,
      description: data.description,
      triggerReasons: data.triggerReasons,
    })
    .returning();

  revalidatePath("/[locale]/settings/resources", "page");
  return resource;
}

export async function updateResource(
  input: z.input<typeof updateResourceSchema>
) {
  const data = updateResourceSchema.parse(input);
  await authorizeTeam(data.teamId);
  const { id, teamId, ...updates } = data;

  const [resource] = await db
    .update(resources)
    .set({ ...updates, updatedAt: new Date() })
    .where(and(eq(resources.id, id), eq(resources.teamId, teamId)))
    .returning();

  revalidatePath("/[locale]/settings/resources", "page");
  return resource;
}

export async function deleteResource(id: string, teamId: string) {
  await authorizeTeam(teamId);
  await db
    .delete(resources)
    .where(and(eq(resources.id, id), eq(resources.teamId, teamId)));
  revalidatePath("/[locale]/settings/resources", "page");
}
