import { QualificationClient } from "./client";
import { requireTeam } from "@/lib/auth/session";

export default async function QualificationSettingsPage() {
  const { teamId } = await requireTeam();

  return <QualificationClient teamId={teamId} />;
}
