import { ResourcesClient } from "./client";
import { requireTeam } from "@/lib/auth/session";

export default async function ResourcesSettingsPage() {
  const { teamId } = await requireTeam();

  return <ResourcesClient teamId={teamId} />;
}
