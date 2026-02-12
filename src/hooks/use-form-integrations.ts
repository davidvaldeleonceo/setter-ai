"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getFormIntegrations,
  createFormIntegration,
  updateFormIntegration,
  deleteFormIntegration,
  regenerateWebhookSecret,
} from "@/actions/form-integrations";

export function useFormIntegrations(teamId: string) {
  return useQuery({
    queryKey: ["form-integrations", teamId],
    queryFn: () => getFormIntegrations(teamId),
    enabled: !!teamId,
  });
}

export function useCreateFormIntegration() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createFormIntegration,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["form-integrations", variables.teamId],
      });
    },
  });
}

export function useUpdateFormIntegration() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateFormIntegration,
    onSuccess: (integration) => {
      queryClient.invalidateQueries({
        queryKey: ["form-integrations", integration.teamId],
      });
    },
  });
}

export function useDeleteFormIntegration() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, teamId }: { id: string; teamId: string }) =>
      deleteFormIntegration(id, teamId),
    onSuccess: (_, { teamId }) => {
      queryClient.invalidateQueries({
        queryKey: ["form-integrations", teamId],
      });
    },
  });
}

export function useRegenerateWebhookSecret() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, teamId }: { id: string; teamId: string }) =>
      regenerateWebhookSecret(id, teamId),
    onSuccess: (integration) => {
      queryClient.invalidateQueries({
        queryKey: ["form-integrations", integration.teamId],
      });
    },
  });
}
