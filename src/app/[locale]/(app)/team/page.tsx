import { TeamClient } from "./client";
import { requireTeam } from "@/lib/auth/session";

export default async function TeamPage() {
  const { teamId } = await requireTeam();

  return <TeamClient teamId={teamId} />;
}
