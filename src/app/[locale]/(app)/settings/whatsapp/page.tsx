import { WhatsAppSettingsClient } from "./client";
import { requireTeam } from "@/lib/auth/session";

export default async function WhatsAppSettingsPage() {
  const { teamId } = await requireTeam();

  return <WhatsAppSettingsClient teamId={teamId} />;
}
