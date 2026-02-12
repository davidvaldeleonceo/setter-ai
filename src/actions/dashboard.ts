"use server";

import { db } from "@/lib/db";
import { leads, conversations, appointments, leadStatusHistory } from "@/lib/db/schema";
import { eq, and, gte, count, sql, desc } from "drizzle-orm";
import { authorizeTeam } from "@/lib/auth/session";

export async function getDashboardStats(teamId: string) {
  await authorizeTeam(teamId);
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);

  const [leadsThisWeek] = await db
    .select({ count: count() })
    .from(leads)
    .where(and(eq(leads.teamId, teamId), gte(leads.createdAt, weekAgo)));

  const [totalLeads] = await db
    .select({ count: count() })
    .from(leads)
    .where(eq(leads.teamId, teamId));

  const [qualifiedLeads] = await db
    .select({ count: count() })
    .from(leads)
    .where(
      and(
        eq(leads.teamId, teamId),
        sql`${leads.stage} IN ('qualified', 'appointment_scheduled')`
      )
    );

  const [appointmentsToday] = await db
    .select({ count: count() })
    .from(appointments)
    .where(
      and(
        eq(appointments.teamId, teamId),
        gte(appointments.scheduledAt, todayStart),
        sql`${appointments.scheduledAt} < ${todayEnd}`
      )
    );

  const [activeConversations] = await db
    .select({ count: count() })
    .from(conversations)
    .where(
      and(
        eq(conversations.teamId, teamId),
        eq(conversations.status, "active")
      )
    );

  const qualificationRate =
    totalLeads.count > 0
      ? Math.round((qualifiedLeads.count / totalLeads.count) * 100)
      : 0;

  return {
    leadsThisWeek: leadsThisWeek.count,
    qualificationRate,
    appointmentsToday: appointmentsToday.count,
    activeConversations: activeConversations.count,
  };
}

export async function getRecentActivity(teamId: string, limit = 10) {
  await authorizeTeam(teamId);
  const recent = await db
    .select({
      id: leadStatusHistory.id,
      leadId: leadStatusHistory.leadId,
      fromStatus: leadStatusHistory.fromStatus,
      toStatus: leadStatusHistory.toStatus,
      changedBy: leadStatusHistory.changedBy,
      createdAt: leadStatusHistory.createdAt,
      leadName: leads.name,
    })
    .from(leadStatusHistory)
    .innerJoin(leads, eq(leadStatusHistory.leadId, leads.id))
    .where(eq(leads.teamId, teamId))
    .orderBy(desc(leadStatusHistory.createdAt))
    .limit(limit);

  return recent;
}
