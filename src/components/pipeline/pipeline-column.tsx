"use client";

import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { cn } from "@/lib/utils";
import { LeadCard } from "./lead-card";

interface Lead {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  source: string;
  qualificationScore?: number | null;
}

interface PipelineColumnProps {
  id: string;
  title: string;
  color: string;
  leads: Lead[];
  locale: string;
}

export function PipelineColumn({
  id,
  title,
  color,
  leads,
  locale,
}: PipelineColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      className={cn(
        "flex w-72 shrink-0 flex-col rounded-lg border bg-muted/30 transition-colors",
        isOver && "border-primary/50 bg-primary/5"
      )}
    >
      <div className="flex items-center gap-2 border-b p-3">
        <div className={cn("h-2.5 w-2.5 rounded-full", color)} />
        <h3 className="text-sm font-semibold">{title}</h3>
        <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
          {leads.length}
        </span>
      </div>

      <div
        ref={setNodeRef}
        className="min-h-[200px] flex-1 space-y-2 overflow-y-auto p-2"
      >
        <SortableContext
          items={leads.map((l) => l.id)}
          strategy={verticalListSortingStrategy}
        >
          {leads.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted-foreground">
              No leads
            </p>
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
        </SortableContext>
      </div>
    </div>
  );
}
