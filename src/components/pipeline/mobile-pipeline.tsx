"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { LeadCard } from "./lead-card";
import { cn } from "@/lib/utils";
import type { LeadStage } from "@/types";

interface Lead {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  source: string;
  qualificationScore?: number | null;
  stage: string;
}

type PipelineData = Record<string, Lead[]>;

const STAGES: { key: LeadStage; color: string }[] = [
  { key: "new", color: "bg-stage-new" },
  { key: "contacted", color: "bg-stage-contacted" },
  { key: "qualifying", color: "bg-stage-qualifying" },
  { key: "qualified", color: "bg-stage-qualified" },
  { key: "appointment_scheduled", color: "bg-stage-scheduled" },
  { key: "disqualified", color: "bg-stage-disqualified" },
];

const STAGE_TRANSLATION_MAP: Record<LeadStage, string> = {
  new: "new",
  contacted: "contacted",
  qualifying: "qualifying",
  qualified: "qualified",
  appointment_scheduled: "appointmentScheduled",
  disqualified: "disqualified",
};

interface MobilePipelineProps {
  data: PipelineData;
  locale: string;
}

export function MobilePipeline({ data, locale }: MobilePipelineProps) {
  const t = useTranslations("pipeline.stages");
  const [activeStage, setActiveStage] = useState<LeadStage>("new");

  const leads = data[activeStage] ?? [];

  return (
    <div className="space-y-4">
      {/* Stage selector - horizontal scroll */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        {STAGES.map((stage) => {
          const count = (data[stage.key] ?? []).length;
          const isActive = activeStage === stage.key;

          return (
            <button
              key={stage.key}
              onClick={() => setActiveStage(stage.key)}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
                isActive
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-background text-muted-foreground hover:bg-muted"
              )}
            >
              <div className={cn("h-2 w-2 rounded-full", stage.color)} />
              {t(STAGE_TRANSLATION_MAP[stage.key])}
              <Badge
                variant="secondary"
                className="h-5 min-w-[20px] justify-center px-1 text-xs"
              >
                {count}
              </Badge>
            </button>
          );
        })}
      </div>

      {/* Leads list */}
      <div className="space-y-2">
        {leads.length === 0 ? (
          <div className="rounded-lg border border-dashed py-12 text-center">
            <p className="text-sm text-muted-foreground">
              No leads in this stage
            </p>
          </div>
        ) : (
          leads.map((lead) => (
            <LeadCard
              key={lead.id}
              id={lead.id}
              name={lead.name}
              phone={lead.phone}
              email={lead.email}
              source={lead.source}
              qualificationScore={lead.qualificationScore}
              locale={locale}
            />
          ))
        )}
      </div>
    </div>
  );
}
