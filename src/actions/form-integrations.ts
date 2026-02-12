"use server";

import { db } from "@/lib/db";
import { formIntegrations } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod/v4";
import { randomBytes } from "crypto";

const createIntegrationSchema = z.object({
  teamId: z.string(),
  provider: z.enum(["tally", "typeform", "google_forms", "jotform"]),
  label: z.string().min(1, "Label is required").optional(),
  fieldMapping: z
    .record(z.string(), z.string())
    .default({ name: "name", phone: "phone", email: "email" }),
});

const updateIntegrationSchema = z.object({
  id: z.string(),
  teamId: z.string(),
  label: z.string().min(1).optional(),
  fieldMapping: z.record(z.string(), z.string()).optional(),
});

export async function getFormIntegrations(teamId: string) {
  return db.query.formIntegrations.findMany({
    where: eq(formIntegrations.teamId, teamId),
    orderBy: [desc(formIntegrations.createdAt)],
  });
}

export async function getFormIntegration(id: string) {
  return db.query.formIntegrations.findFirst({
    where: eq(formIntegrations.id, id),
  });
}

export async function createFormIntegration(
  input: z.input<typeof createIntegrationSchema>
) {
  const data = createIntegrationSchema.parse(input);
  const webhookSecret = randomBytes(32).toString("hex");

  const [integration] = await db
    .insert(formIntegrations)
    .values({
      teamId: data.teamId,
      provider: data.provider,
      label: data.label,
      fieldMapping: data.fieldMapping,
      webhookSecret,
    })
    .returning();

  revalidatePath("/[locale]/settings/integrations", "page");
  return integration;
}

export async function updateFormIntegration(
  input: z.input<typeof updateIntegrationSchema>
) {
  const data = updateIntegrationSchema.parse(input);
  const { id, teamId, ...updates } = data;

  const [integration] = await db
    .update(formIntegrations)
    .set({ ...updates, updatedAt: new Date() })
    .where(and(eq(formIntegrations.id, id), eq(formIntegrations.teamId, teamId)))
    .returning();

  revalidatePath("/[locale]/settings/integrations", "page");
  return integration;
}

export async function deleteFormIntegration(id: string, teamId: string) {
  await db
    .delete(formIntegrations)
    .where(and(eq(formIntegrations.id, id), eq(formIntegrations.teamId, teamId)));

  revalidatePath("/[locale]/settings/integrations", "page");
}

export async function regenerateWebhookSecret(id: string, teamId: string) {
  const newSecret = randomBytes(32).toString("hex");

  const [integration] = await db
    .update(formIntegrations)
    .set({ webhookSecret: newSecret, updatedAt: new Date() })
    .where(and(eq(formIntegrations.id, id), eq(formIntegrations.teamId, teamId)))
    .returning();

  revalidatePath("/[locale]/settings/integrations", "page");
  return integration;
}
