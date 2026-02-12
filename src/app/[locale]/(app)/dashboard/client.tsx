"use client";

import { useTranslations } from "next-intl";
import { Users, TrendingUp, Calendar, MessageSquare, Clock, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboardStats, useRecentActivity } from "@/hooks/use-dashboard";

const STAGE_LABELS: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  qualifying: "Qualifying",
  qualified: "Qualified",
  appointment_scheduled: "Scheduled",
  disqualified: "Disqualified",
};

interface DashboardClientProps {
  teamId: string;
}

export function DashboardClient({ teamId }: DashboardClientProps) {
  const t = useTranslations("dashboard");
  const { data: stats, isLoading: statsLoading } = useDashboardStats(teamId);
  const { data: activity, isLoading: activityLoading } = useRecentActivity(teamId);

  const statCards = [
    {
      title: t("leadsThisWeek"),
      value: stats?.leadsThisWeek ?? 0,
      icon: Users,
    },
    {
      title: t("qualificationRate"),
      value: `${stats?.qualificationRate ?? 0}%`,
      icon: TrendingUp,
    },
    {
      title: t("appointmentsToday"),
      value: stats?.appointmentsToday ?? 0,
      icon: Calendar,
    },
    {
      title: t("activeConversations"),
      value: stats?.activeConversations ?? 0,
      icon: MessageSquare,
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t("title")}</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-2xl font-bold">{stat.value}</div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("recentActivity")}</CardTitle>
        </CardHeader>
        <CardContent>
          {activityLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : !activity || activity.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No recent activity. Leads and conversations will appear here.
            </p>
          ) : (
            <div className="space-y-3">
              {activity.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center gap-3 text-sm"
                >
                  <Clock className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="font-medium">{entry.leadName}</span>
                  {entry.fromStatus && (
                    <>
                      <span className="text-muted-foreground">
                        {STAGE_LABELS[entry.fromStatus] ?? entry.fromStatus}
                      </span>
                      <ArrowRight className="h-3 w-3 text-muted-foreground" />
                    </>
                  )}
                  <span className="text-muted-foreground">
                    {STAGE_LABELS[entry.toStatus] ?? entry.toStatus}
                  </span>
                  <span className="ml-auto text-xs text-muted-foreground">
                    {new Date(entry.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
