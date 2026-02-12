import { CalendarSettingsClient } from "./client";
import { requireTeam } from "@/lib/auth/session";

export default async function CalendarSettingsPage() {
  const { teamId } = await requireTeam();

  return <CalendarSettingsClient teamId={teamId} />;
}
