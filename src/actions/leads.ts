"use server";

import { db } from "@/lib/db";
import { leads, leadStatusHistory } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod/v4";
import { emitLeadEvent } from "@/lib/events/lead-events";
import { authorizeTeam } from "@/lib/auth/session";

// --- Schemas ---

const createLeadSchema = z.object({
  teamId: z.string(),
  name: z.string().min(1, "Name is required"),
  phone: z.string().min(1, "Phone is required"),
  email: z.email().optional(),
  source: z.enum(["tally", "typeform", "google_forms", "jotform", "manual", "api"]).default("manual"),
});

const updateLeadSchema = z.object({
  id: z.string(),
  teamId: z.string(),
  name: z.string().min(1).optional(),
  phone: z.string().min(1).optional(),
  email: z.email().nullable().optional(),
  assignedSetterId: z.string().nullable().optional(),
  assignedCloserId: z.string().nullable().optional(),
  qualificationScore: z.number().int().min(0).max(100).nullable().optional(),
});

const moveLeadSchema = z.object({
  id: z.string(),
  teamId: z.string(),
  toStage: z.enum(["new", "contacted", "qualifying", "qualified", "appointment_scheduled", "disqualified"]),
  changedBy: z.string().optional(),
});

// --- Actions ---

export async function getLeadsByTeam(teamId: string) {
  await authorizeTeam(teamId);
  return db.query.leads.findMany({
    where: eq(leads.teamId, teamId),
    orderBy: [desc(leads.createdAt)],
  });
}

export async function getLeadsByStage(teamId: string) {
  await authorizeTeam(teamId);
  const allLeads = await db.query.leads.findMany({
    where: eq(leads.teamId, teamId),
    orderBy: [desc(leads.createdAt)],
  });

  const stages = [
    "new",
    "contacted",
    "qualifying",
    "qualified",
    "appointment_scheduled",
    "disqualified",
  ] as const;

  const grouped = Object.fromEntries(
    stages.map((stage) => [
      stage,
      allLeads.filter((l) => l.stage === stage),
    ])
  );

  return grouped;
}

export async function getLeadById(id: string, teamId: string) {
  await authorizeTeam(teamId);
  return db.query.leads.findFirst({
    where: and(eq(leads.id, id), eq(leads.teamId, teamId)),
  });
}

export async function createLead(input: z.input<typeof createLeadSchema>) {
  const data = createLeadSchema.parse(input);
  await authorizeTeam(data.teamId);

  const lead = await db.transaction(async (tx) => {
    const [newLead] = await tx
      .insert(leads)
      .values({
        teamId: data.teamId,
        name: data.name,
        phone: data.phone,
        email: data.email,
        source: data.source,
        stage: "new",
      })
      .returning();

    // Record initial status
    await tx.insert(leadStatusHistory).values({
      leadId: newLead.id,
      fromStatus: null,
      toStatus: "new",
    });

    return newLead;
  });

  emitLeadEvent({ type: "lead_created", teamId: data.teamId, lead });

  revalidatePath("/[locale]/pipeline", "page");
  revalidatePath("/[locale]/dashboard", "page");

  return lead;
}

export async function updateLead(input: z.input<typeof updateLeadSchema>) {
  const data = updateLeadSchema.parse(input);
  await authorizeTeam(data.teamId);
  const { id, teamId, ...updates } = data;

  const [lead] = await db
    .update(leads)
    .set({ ...updates, updatedAt: new Date() })
    .where(and(eq(leads.id, id), eq(leads.teamId, teamId)))
    .returning();

  emitLeadEvent({ type: "lead_updated", teamId, lead });

  revalidatePath("/[locale]/pipeline", "page");
  revalidatePath(`/[locale]/leads/${id}`, "page");

  return lead;
}

export async function moveLeadStage(input: z.input<typeof moveLeadSchema>) {
  const data = moveLeadSchema.parse(input);
  await authorizeTeam(data.teamId);

  const current = await db.query.leads.findFirst({
    where: and(eq(leads.id, data.id), eq(leads.teamId, data.teamId)),
    columns: { stage: true },
  });

  if (!current) throw new Error("Lead not found");

  const [lead] = await db
    .update(leads)
    .set({ stage: data.toStage, updatedAt: new Date() })
    .where(and(eq(leads.id, data.id), eq(leads.teamId, data.teamId)))
    .returning();

  await db.insert(leadStatusHistory).values({
    leadId: data.id,
    fromStatus: current.stage,
    toStatus: data.toStage,
    changedBy: data.changedBy,
  });

  emitLeadEvent({ type: "lead_moved", teamId: data.teamId, lead });

  revalidatePath("/[locale]/pipeline", "page");
  revalidatePath(`/[locale]/leads/${data.id}`, "page");
  revalidatePath("/[locale]/dashboard", "page");

  return lead;
}

export async function deleteLead(id: string, teamId: string) {
  await authorizeTeam(teamId);
  await db
    .delete(leads)
    .where(and(eq(leads.id, id), eq(leads.teamId, teamId)));

  emitLeadEvent({ type: "lead_deleted", teamId, leadId: id });

  revalidatePath("/[locale]/pipeline", "page");
  revalidatePath("/[locale]/dashboard", "page");
}

export async function getLeadTimeline(leadId: string) {
  return db.query.leadStatusHistory.findMany({
    where: eq(leadStatusHistory.leadId, leadId),
    orderBy: [desc(leadStatusHistory.createdAt)],
  });
}
