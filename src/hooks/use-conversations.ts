import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getConversations,
  getConversation,
  getMessages,
  sendMessage,
  toggleAi,
} from "@/actions/conversations";

export function useConversations(teamId: string) {
  return useQuery({
    queryKey: ["conversations", teamId],
    queryFn: () => getConversations(teamId),
    enabled: !!teamId,
  });
}

export function useConversation(id: string, teamId: string) {
  return useQuery({
    queryKey: ["conversation", id],
    queryFn: () => getConversation(id, teamId),
    enabled: !!id && !!teamId,
  });
}

export function useMessages(conversationId: string) {
  return useQuery({
    queryKey: ["messages", conversationId],
    queryFn: () => getMessages(conversationId),
    enabled: !!conversationId,
    refetchInterval: 5000,
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: sendMessage,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["messages", variables.conversationId],
      });
      queryClient.invalidateQueries({
        queryKey: ["conversations"],
      });
    },
  });
}

export function useToggleAi() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: toggleAi,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["conversation", variables.conversationId],
      });
      queryClient.invalidateQueries({
        queryKey: ["conversations"],
      });
    },
  });
}
