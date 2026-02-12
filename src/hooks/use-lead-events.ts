"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

export function useLeadEvents(teamId: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!teamId) return;

    const eventSource = new EventSource(`/api/sse/leads?teamId=${teamId}`);

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        // Invalidate relevant queries on any lead event
        queryClient.invalidateQueries({ queryKey: ["pipeline", teamId] });
        queryClient.invalidateQueries({ queryKey: ["dashboard", teamId] });

        if (data.type === "lead_updated" || data.type === "lead_moved") {
          queryClient.invalidateQueries({
            queryKey: ["lead", data.lead?.id],
          });
        }
      } catch {
        // Ignore parse errors from heartbeats
      }
    };

    eventSource.onerror = () => {
      // EventSource will automatically reconnect
    };

    return () => {
      eventSource.close();
    };
  }, [teamId, queryClient]);
}
