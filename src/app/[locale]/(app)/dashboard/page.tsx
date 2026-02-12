import { DashboardClient } from "./client";
import { requireTeam } from "@/lib/auth/session";

export default async function DashboardPage() {
  const { teamId } = await requireTeam();

  return <DashboardClient teamId={teamId} />;
}
