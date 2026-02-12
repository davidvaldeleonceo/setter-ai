"use server";

import { db } from "@/lib/db";
import { appointments, leads } from "@/lib/db/schema";
import { eq, and, desc, gte, lte } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod/v4";
import { authorizeTeam } from "@/lib/auth/session";

// --- Schemas ---

const createAppointmentSchema = z.object({
  teamId: z.string(),
  leadId: z.string(),
  closerId: z.string().optional(),
  scheduledAt: z.string().transform((s) => new Date(s)),
  durationMinutes: z.number().int().min(15).max(180).default(30),
  meetingLink: z.string().optional(),
  notes: z.string().optional(),
});

const updateAppointmentSchema = z.object({
  id: z.string(),
  teamId: z.string(),
  status: z
    .enum(["scheduled", "confirmed", "completed", "cancelled", "no_show"])
    .optional(),
  scheduledAt: z
    .string()
    .transform((s) => new Date(s))
    .optional(),
  durationMinutes: z.number().int().min(15).max(180).optional(),
  closerId: z.string().nullable().optional(),
  meetingLink: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  calendarEventId: z.string().nullable().optional(),
});

// --- Queries ---

export async function getAppointments(teamId: string) {
  await authorizeTeam(teamId);
  return db
    .select({
      id: appointments.id,
      teamId: appointments.teamId,
      leadId: appointments.leadId,
      closerId: appointments.closerId,
      scheduledAt: appointments.scheduledAt,
      durationMinutes: appointments.durationMinutes,
      status: appointments.status,
      calendarEventId: appointments.calendarEventId,
      meetingLink: appointments.meetingLink,
      notes: appointments.notes,
      createdAt: appointments.createdAt,
      updatedAt: appointments.updatedAt,
      leadName: leads.name,
      leadPhone: leads.phone,
      leadEmail: leads.email,
    })
    .from(appointments)
    .innerJoin(leads, eq(appointments.leadId, leads.id))
    .where(eq(appointments.teamId, teamId))
    .orderBy(desc(appointments.scheduledAt));
}

export async function getAppointmentsByDateRange(
  teamId: string,
  start: Date,
  end: Date
) {
  await authorizeTeam(teamId);
  return db
    .select({
      id: appointments.id,
      teamId: appointments.teamId,
      leadId: appointments.leadId,
      closerId: appointments.closerId,
      scheduledAt: appointments.scheduledAt,
      durationMinutes: appointments.durationMinutes,
      status: appointments.status,
      meetingLink: appointments.meetingLink,
      notes: appointments.notes,
      leadName: leads.name,
      leadPhone: leads.phone,
    })
    .from(appointments)
    .innerJoin(leads, eq(appointments.leadId, leads.id))
    .where(
      and(
        eq(appointments.teamId, teamId),
        gte(appointments.scheduledAt, start),
        lte(appointments.scheduledAt, end)
      )
    )
    .orderBy(appointments.scheduledAt);
}

export async function getAppointment(id: string, teamId: string) {
  await authorizeTeam(teamId);
  const result = await db
    .select({
      id: appointments.id,
      teamId: appointments.teamId,
      leadId: appointments.leadId,
      closerId: appointments.closerId,
      scheduledAt: appointments.scheduledAt,
      durationMinutes: appointments.durationMinutes,
      status: appointments.status,
      calendarEventId: appointments.calendarEventId,
      meetingLink: appointments.meetingLink,
      notes: appointments.notes,
      createdAt: appointments.createdAt,
      leadName: leads.name,
      leadPhone: leads.phone,
      leadEmail: leads.email,
    })
    .from(appointments)
    .innerJoin(leads, eq(appointments.leadId, leads.id))
    .where(and(eq(appointments.id, id), eq(appointments.teamId, teamId)))
    .limit(1);

  return result[0] ?? null;
}

// --- Mutations ---

export async function createAppointment(
  input: z.input<typeof createAppointmentSchema>
) {
  const data = createAppointmentSchema.parse(input);
  await authorizeTeam(data.teamId);

  const appointment = await db.transaction(async (tx) => {
    const [apt] = await tx
      .insert(appointments)
      .values({
        teamId: data.teamId,
        leadId: data.leadId,
        closerId: data.closerId,
        scheduledAt: data.scheduledAt,
        durationMinutes: data.durationMinutes,
        meetingLink: data.meetingLink,
        notes: data.notes,
        status: "scheduled",
      })
      .returning();

    // Update lead stage to appointment_scheduled
    await tx
      .update(leads)
      .set({ stage: "appointment_scheduled", updatedAt: new Date() })
      .where(eq(leads.id, data.leadId));

    return apt;
  });

  revalidatePath("/[locale]/appointments", "page");
  revalidatePath("/[locale]/pipeline", "page");
  revalidatePath("/[locale]/dashboard", "page");

  return appointment;
}

export async function updateAppointment(
  input: z.input<typeof updateAppointmentSchema>
) {
  const data = updateAppointmentSchema.parse(input);
  await authorizeTeam(data.teamId);
  const { id, teamId, ...updates } = data;

  const [appointment] = await db
    .update(appointments)
    .set({ ...updates, updatedAt: new Date() })
    .where(and(eq(appointments.id, id), eq(appointments.teamId, teamId)))
    .returning();

  revalidatePath("/[locale]/appointments", "page");
  revalidatePath("/[locale]/dashboard", "page");

  return appointment;
}

export async function cancelAppointment(id: string, teamId: string) {
  await authorizeTeam(teamId);
  const [appointment] = await db
    .update(appointments)
    .set({ status: "cancelled", updatedAt: new Date() })
    .where(and(eq(appointments.id, id), eq(appointments.teamId, teamId)))
    .returning();

  revalidatePath("/[locale]/appointments", "page");
  revalidatePath("/[locale]/dashboard", "page");

  return appointment;
}
