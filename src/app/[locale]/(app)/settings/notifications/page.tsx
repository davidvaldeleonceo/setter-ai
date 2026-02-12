import { NotificationsClient } from "./client";
import { requireTeam } from "@/lib/auth/session";

export default async function NotificationsSettingsPage() {
  const { teamId } = await requireTeam();

  return <NotificationsClient teamId={teamId} />;
}
