"use client";

import { useTranslations } from "next-intl";
import { KanbanBoard } from "@/components/pipeline/kanban-board";
import { CreateLeadDialog } from "@/components/pipeline/create-lead-dialog";
import { usePipelineLeads } from "@/hooks/use-leads";
import { useLeadEvents } from "@/hooks/use-lead-events";
import { Skeleton } from "@/components/ui/skeleton";

interface PipelineClientProps {
  teamId: string;
  locale: string;
}

export function PipelineClient({ teamId, locale }: PipelineClientProps) {
  const t = useTranslations("pipeline");
  const { data, isLoading } = usePipelineLeads(teamId);

  // Subscribe to real-time updates
  useLeadEvents(teamId);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-10 w-28" />
        </div>
        <div className="flex gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-64 w-72 shrink-0" />
          ))}
        </div>
      </div>
    );
  }

  const emptyData = {
    new: [],
    contacted: [],
    qualifying: [],
    qualified: [],
    appointment_scheduled: [],
    disqualified: [],
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t("title")}</h1>
        <CreateLeadDialog teamId={teamId} />
      </div>

      <KanbanBoard
        data={data ?? emptyData}
        teamId={teamId}
        locale={locale}
      />
    </div>
  );
}
