"use server";

import { db } from "@/lib/db";
import { notificationSettings } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod/v4";
import { authorizeTeam } from "@/lib/auth/session";

const saveNotificationSchema = z.object({
  teamId: z.string(),
  event: z.enum([
    "lead_created",
    "lead_qualified",
    "lead_disqualified",
    "appointment_scheduled",
    "appointment_cancelled",
    "human_takeover_requested",
  ]),
  channel: z.string().default("slack"),
  config: z.object({
    webhookUrl: z.string().url(),
  }),
});

export async function getNotificationSettings(teamId: string) {
  await authorizeTeam(teamId);
  return db.query.notificationSettings.findMany({
    where: eq(notificationSettings.teamId, teamId),
  });
}

export async function saveNotificationSetting(
  input: z.input<typeof saveNotificationSchema>
) {
  const data = saveNotificationSchema.parse(input);
  await authorizeTeam(data.teamId);

  // Upsert by team + event
  const existing = await db.query.notificationSettings.findFirst({
    where: and(
      eq(notificationSettings.teamId, data.teamId),
      eq(notificationSettings.event, data.event)
    ),
    columns: { id: true },
  });

  if (existing) {
    const [setting] = await db
      .update(notificationSettings)
      .set({ channel: data.channel, config: data.config })
      .where(eq(notificationSettings.id, existing.id))
      .returning();
    revalidatePath("/[locale]/settings/notifications", "page");
    return setting;
  }

  const [setting] = await db
    .insert(notificationSettings)
    .values({
      teamId: data.teamId,
      event: data.event,
      channel: data.channel,
      config: data.config,
    })
    .returning();

  revalidatePath("/[locale]/settings/notifications", "page");
  return setting;
}

export async function deleteNotificationSetting(id: string, teamId: string) {
  await authorizeTeam(teamId);
  await db
    .delete(notificationSettings)
    .where(
      and(
        eq(notificationSettings.id, id),
        eq(notificationSettings.teamId, teamId)
      )
    );
  revalidatePath("/[locale]/settings/notifications", "page");
}

// Helper to send notifications for an event
export async function triggerNotification(
  teamId: string,
  event: string,
  leadName: string,
  details: string
) {
  const { sendSlackNotification, buildLeadNotification } = await import(
    "@/lib/notifications/slack"
  );

  const settings = await db.query.notificationSettings.findMany({
    where: and(
      eq(notificationSettings.teamId, teamId),
      eq(notificationSettings.event, event as typeof notificationSettings.event.enumValues[number])
    ),
  });

  for (const setting of settings) {
    const config = setting.config as { webhookUrl?: string };
    if (!config?.webhookUrl) continue;

    try {
      const notification = buildLeadNotification(event, leadName, details);
      await sendSlackNotification({
        webhookUrl: config.webhookUrl,
        ...notification,
      });
    } catch (error) {
      console.error(`Failed to send ${setting.channel} notification:`, error);
    }
  }
}
