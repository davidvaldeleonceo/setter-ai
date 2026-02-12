"use client";

import { useQuery } from "@tanstack/react-query";
import { getDashboardStats, getRecentActivity } from "@/actions/dashboard";

export function useDashboardStats(teamId: string) {
  return useQuery({
    queryKey: ["dashboard", teamId],
    queryFn: () => getDashboardStats(teamId),
    enabled: !!teamId,
  });
}

export function useRecentActivity(teamId: string) {
  return useQuery({
    queryKey: ["recent-activity", teamId],
    queryFn: () => getRecentActivity(teamId),
    enabled: !!teamId,
  });
}
