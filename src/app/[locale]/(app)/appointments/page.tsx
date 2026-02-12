import { AppointmentsClient } from "./client";
import { requireTeam } from "@/lib/auth/session";

export default async function AppointmentsPage() {
  const { teamId } = await requireTeam();

  return <AppointmentsClient teamId={teamId} />;
}
