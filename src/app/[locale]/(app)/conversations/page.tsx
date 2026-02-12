import { ConversationsClient } from "./client";
import { requireTeam } from "@/lib/auth/session";

export default async function ConversationsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const { teamId } = await requireTeam();

  return <ConversationsClient teamId={teamId} locale={locale} />;
}
