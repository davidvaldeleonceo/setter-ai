import { OrganizationClient } from "./client";
import { requireTeam } from "@/lib/auth/session";
import { getTeamSettings } from "@/actions/team-settings";

export default async function OrganizationSettingsPage() {
  const { teamId } = await requireTeam();
  const settings = await getTeamSettings(teamId);

  return (
    <OrganizationClient
      teamId={teamId}
      initialName={settings?.name ?? ""}
      initialTimezone={settings?.timezone ?? "UTC"}
    />
  );
}
