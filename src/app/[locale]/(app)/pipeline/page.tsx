import { PipelineClient } from "./client";
import { requireTeam } from "@/lib/auth/session";

export default async function PipelinePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const { teamId } = await requireTeam();

  return <PipelineClient teamId={teamId} locale={locale} />;
}
