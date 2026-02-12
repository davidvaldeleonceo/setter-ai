"use server";

import { db } from "@/lib/db";
import { teams } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod/v4";
import { revalidatePath } from "next/cache";
import { encrypt, decrypt } from "@/lib/crypto";
import { authorizeTeam } from "@/lib/auth/session";

const updateWhatsAppSchema = z.object({
  teamId: z.string(),
  whatsappPhoneNumberId: z.string().min(1, "Phone Number ID is required"),
  whatsappApiKey: z.string().min(1, "API Key is required"),
});

export async function getTeamSettings(teamId: string) {
  await authorizeTeam(teamId);
  const team = await db.query.teams.findFirst({
    where: eq(teams.id, teamId),
    columns: {
      id: true,
      name: true,
      slug: true,
      whatsappPhoneNumberId: true,
      whatsappApiKey: true,
      timezone: true,
    },
  });

  if (!team) return null;

  // Decrypt API key for display (mask it)
  let maskedApiKey = "";
  if (team.whatsappApiKey) {
    try {
      const decrypted = decrypt(team.whatsappApiKey);
      maskedApiKey = decrypted.slice(0, 8) + "..." + decrypted.slice(-4);
    } catch {
      // Key wasn't encrypted (legacy data), show masked raw value
      maskedApiKey = team.whatsappApiKey.slice(0, 8) + "..." + team.whatsappApiKey.slice(-4);
    }
  }

  return {
    ...team,
    whatsappApiKey: maskedApiKey,
  };
}

/**
 * Get the raw (decrypted) API key for server-side use only.
 */
export async function getDecryptedApiKey(teamId: string): Promise<string | null> {
  const team = await db.query.teams.findFirst({
    where: eq(teams.id, teamId),
    columns: { whatsappApiKey: true },
  });

  if (!team?.whatsappApiKey) return null;

  try {
    return decrypt(team.whatsappApiKey);
  } catch {
    // Legacy unencrypted key
    return team.whatsappApiKey;
  }
}

export async function updateWhatsAppSettings(
  input: z.input<typeof updateWhatsAppSchema>
) {
  const data = updateWhatsAppSchema.parse(input);
  await authorizeTeam(data.teamId);

  // Encrypt the API key before storing
  let encryptedApiKey: string;
  try {
    encryptedApiKey = encrypt(data.whatsappApiKey);
  } catch {
    // If ENCRYPTION_KEY is not set, store as-is (dev environment)
    encryptedApiKey = data.whatsappApiKey;
  }

  const [team] = await db
    .update(teams)
    .set({
      whatsappPhoneNumberId: data.whatsappPhoneNumberId,
      whatsappApiKey: encryptedApiKey,
      updatedAt: new Date(),
    })
    .where(eq(teams.id, data.teamId))
    .returning();

  revalidatePath("/[locale]/settings/whatsapp", "page");

  return team;
}
