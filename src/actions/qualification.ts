"use server";

import { db } from "@/lib/db";
import { qualificationConfigs } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod/v4";
import { authorizeTeam } from "@/lib/auth/session";

const questionSchema = z.object({
  question: z.string().min(1),
  weight: z.number().int().min(1).max(100),
});

const saveConfigSchema = z.object({
  teamId: z.string(),
  aiPersona: z.string().min(1),
  greetingTemplate: z.string().min(1),
  questions: z.array(questionSchema),
  qualificationThreshold: z.number().int().min(0).max(100),
  qualifiedMessage: z.string().min(1),
  disqualifiedMessage: z.string().min(1),
  model: z.string().default("gpt-4o-mini"),
});

export async function getQualificationConfig(teamId: string) {
  await authorizeTeam(teamId);
  const config = await db.query.qualificationConfigs.findFirst({
    where: eq(qualificationConfigs.teamId, teamId),
  });
  return config ?? null;
}

export async function saveQualificationConfig(
  input: z.input<typeof saveConfigSchema>
) {
  const data = saveConfigSchema.parse(input);
  await authorizeTeam(data.teamId);

  // Upsert: check if config exists
  const existing = await db.query.qualificationConfigs.findFirst({
    where: eq(qualificationConfigs.teamId, data.teamId),
    columns: { id: true },
  });

  if (existing) {
    const [config] = await db
      .update(qualificationConfigs)
      .set({
        aiPersona: data.aiPersona,
        greetingTemplate: data.greetingTemplate,
        questions: data.questions,
        qualificationThreshold: data.qualificationThreshold,
        qualifiedMessage: data.qualifiedMessage,
        disqualifiedMessage: data.disqualifiedMessage,
        model: data.model,
        updatedAt: new Date(),
      })
      .where(eq(qualificationConfigs.id, existing.id))
      .returning();

    revalidatePath("/[locale]/settings/qualification", "page");
    return config;
  }

  const [config] = await db
    .insert(qualificationConfigs)
    .values({
      teamId: data.teamId,
      aiPersona: data.aiPersona,
      greetingTemplate: data.greetingTemplate,
      questions: data.questions,
      qualificationThreshold: data.qualificationThreshold,
      qualifiedMessage: data.qualifiedMessage,
      disqualifiedMessage: data.disqualifiedMessage,
      model: data.model,
    })
    .returning();

  revalidatePath("/[locale]/settings/qualification", "page");
  return config;
}
