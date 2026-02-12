import { IntegrationsClient } from "./client";
import { requireTeam } from "@/lib/auth/session";

export default async function IntegrationsSettingsPage() {
  const { teamId } = await requireTeam();

  return <IntegrationsClient teamId={teamId} />;
}
