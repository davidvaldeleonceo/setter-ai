"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getLeadsByStage,
  getLeadById,
  createLead,
  updateLead,
  moveLeadStage,
  deleteLead,
  getLeadTimeline,
} from "@/actions/leads";
import type { LeadStage } from "@/types";

export function usePipelineLeads(teamId: string) {
  return useQuery({
    queryKey: ["pipeline", teamId],
    queryFn: () => getLeadsByStage(teamId),
    enabled: !!teamId,
  });
}

export function useLead(id: string, teamId: string) {
  return useQuery({
    queryKey: ["lead", id],
    queryFn: () => getLeadById(id, teamId),
    enabled: !!id && !!teamId,
  });
}

export function useLeadTimeline(leadId: string) {
  return useQuery({
    queryKey: ["lead-timeline", leadId],
    queryFn: () => getLeadTimeline(leadId),
    enabled: !!leadId,
  });
}

export function useCreateLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createLead,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["pipeline", variables.teamId] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUpdateLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateLead,
    onSuccess: (lead) => {
      queryClient.invalidateQueries({ queryKey: ["pipeline", lead.teamId] });
      queryClient.invalidateQueries({ queryKey: ["lead", lead.id] });
    },
  });
}

export function useMoveLeadStage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: moveLeadStage,
    onMutate: async (variables) => {
      // Optimistic update
      await queryClient.cancelQueries({ queryKey: ["pipeline", variables.teamId] });

      const previous = queryClient.getQueryData<Record<string, Array<{ id: string; stage: string }>>>(
        ["pipeline", variables.teamId]
      );

      if (previous) {
        const updated = { ...previous };
        // Find the lead in all stages
        for (const stage of Object.keys(updated)) {
          const idx = updated[stage].findIndex((l) => l.id === variables.id);
          if (idx !== -1) {
            const [lead] = updated[stage].splice(idx, 1);
            updated[variables.toStage] = [
              { ...lead, stage: variables.toStage },
              ...updated[variables.toStage],
            ];
            break;
          }
        }
        queryClient.setQueryData(["pipeline", variables.teamId], updated);
      }

      return { previous };
    },
    onError: (_, variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(
          ["pipeline", variables.teamId],
          context.previous
        );
      }
    },
    onSettled: (_, __, variables) => {
      queryClient.invalidateQueries({ queryKey: ["pipeline", variables.teamId] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useDeleteLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, teamId }: { id: string; teamId: string }) =>
      deleteLead(id, teamId),
    onSuccess: (_, { teamId }) => {
      queryClient.invalidateQueries({ queryKey: ["pipeline", teamId] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
