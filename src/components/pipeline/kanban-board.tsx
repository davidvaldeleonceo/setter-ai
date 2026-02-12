"use client";

import { useState, useCallback } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from "@dnd-kit/core";
import { useTranslations } from "next-intl";
import { PipelineColumn } from "./pipeline-column";
import { LeadCard } from "./lead-card";
import { MobilePipeline } from "./mobile-pipeline";
import { useMoveLeadStage } from "@/hooks/use-leads";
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

interface KanbanBoardProps {
  data: PipelineData;
  teamId: string;
  locale: string;
}

export function KanbanBoard({ data, teamId, locale }: KanbanBoardProps) {
  const t = useTranslations("pipeline.stages");
  const moveStage = useMoveLeadStage();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [localData, setLocalData] = useState<PipelineData>(data);

  // Sync with server data when it changes
  if (data !== localData && !activeId) {
    setLocalData(data);
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 5 },
    })
  );

  const findLead = useCallback(
    (id: string): Lead | undefined => {
      for (const leads of Object.values(localData)) {
        const lead = leads.find((l) => l.id === id);
        if (lead) return lead;
      }
      return undefined;
    },
    [localData]
  );

  const findContainer = useCallback(
    (id: string): string | undefined => {
      // Check if id is a column id
      if (id in localData) return id;

      // Otherwise find which column contains this lead
      for (const [stage, leads] of Object.entries(localData)) {
        if (leads.some((l) => l.id === id)) return stage;
      }
      return undefined;
    },
    [localData]
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeContainer = findContainer(active.id as string);
    const overContainer = findContainer(over.id as string);

    if (!activeContainer || !overContainer || activeContainer === overContainer) {
      return;
    }

    setLocalData((prev) => {
      const activeItems = [...prev[activeContainer]];
      const overItems = [...prev[overContainer]];

      const activeIdx = activeItems.findIndex((l) => l.id === active.id);
      if (activeIdx === -1) return prev;

      const [movedLead] = activeItems.splice(activeIdx, 1);

      return {
        ...prev,
        [activeContainer]: activeItems,
        [overContainer]: [{ ...movedLead, stage: overContainer }, ...overItems],
      };
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const overContainer = findContainer(over.id as string);
    if (!overContainer) return;

    const activeContainer = findContainer(active.id as string);
    if (activeContainer === overContainer && activeContainer) {
      // Same column - no stage change needed
      return;
    }

    // Move lead to new stage on the server
    moveStage.mutate({
      id: active.id as string,
      teamId,
      toStage: overContainer as LeadStage,
    });
  };

  const activeLead = activeId ? findLead(activeId) : null;

  return (
    <>
      {/* Mobile: stage selector + card list */}
      <div className="md:hidden">
        <MobilePipeline data={localData} locale={locale} />
      </div>

      {/* Desktop: drag-and-drop Kanban */}
      <div className="hidden md:block">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-4 overflow-x-auto pb-4">
            {STAGES.map((stage) => (
              <PipelineColumn
                key={stage.key}
                id={stage.key}
                title={t(STAGE_TRANSLATION_MAP[stage.key])}
                color={stage.color}
                leads={localData[stage.key] ?? []}
                locale={locale}
              />
            ))}
          </div>

          <DragOverlay>
            {activeLead ? (
              <div className="w-72 rotate-2 opacity-90">
                <LeadCard
                  id={activeLead.id}
                  name={activeLead.name}
                  phone={activeLead.phone}
                  email={activeLead.email}
                  source={activeLead.source}
                  qualificationScore={activeLead.qualificationScore}
                  locale={locale}
                />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>
    </>
  );
}
