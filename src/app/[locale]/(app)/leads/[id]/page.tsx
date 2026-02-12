import { LeadDetailClient } from "./client";
import { requireTeam } from "@/lib/auth/session";

export default async function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string; locale: string }>;
}) {
  const { id, locale } = await params;
  const { teamId } = await requireTeam();

  return <LeadDetailClient id={id} teamId={teamId} locale={locale} />;
}
