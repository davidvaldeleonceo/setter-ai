import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { teams } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { requireTeam } from "@/lib/auth/session";

export async function PUT(request: NextRequest) {
  try {
    const { session, teamId: activeTeamId } = await requireTeam();

    const { teamId, name, timezone } = await request.json();

    if (!teamId || teamId !== activeTeamId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const [team] = await db
      .update(teams)
      .set({
        ...(name !== undefined && { name }),
        ...(timezone !== undefined && { timezone }),
        updatedAt: new Date(),
      })
      .where(eq(teams.id, teamId))
      .returning();

    return NextResponse.json(team);
  } catch {
    return NextResponse.json(
      { error: "Internal error" },
      { status: 500 }
    );
  }
}
