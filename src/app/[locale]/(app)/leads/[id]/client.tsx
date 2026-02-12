"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft, Trash2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useLead, useLeadTimeline, useMoveLeadStage, useDeleteLead } from "@/hooks/use-leads";
import { STAGE_COLORS, type LeadStage } from "@/types";
import { cn } from "@/lib/utils";

const STAGE_LABELS: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  qualifying: "Qualifying",
  qualified: "Qualified",
  appointment_scheduled: "Scheduled",
  disqualified: "Disqualified",
};

interface LeadDetailClientProps {
  id: string;
  teamId: string;
  locale: string;
}

export function LeadDetailClient({ id, teamId, locale }: LeadDetailClientProps) {
  const t = useTranslations("leads");
  const router = useRouter();
  const { data: lead, isLoading } = useLead(id, teamId);
  const { data: timeline } = useLeadTimeline(id);
  const moveStage = useMoveLeadStage();
  const deleteLead = useDeleteLead();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-64" />
          <Skeleton className="h-64 lg:col-span-2" />
        </div>
      </div>
    );
  }

  if (!lead) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <p className="text-muted-foreground">Lead not found</p>
        <Button
          variant="ghost"
          className="mt-4"
          onClick={() => router.push(`/${locale}/pipeline`)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to pipeline
        </Button>
      </div>
    );
  }

  const handleStageChange = (stage: string) => {
    moveStage.mutate({ id: lead.id, teamId, toStage: stage as LeadStage });
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this lead?")) return;
    await deleteLead.mutateAsync({ id: lead.id, teamId });
    router.push(`/${locale}/pipeline`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.push(`/${locale}/pipeline`)}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-xl font-bold sm:text-2xl">{lead.name}</h1>
        <Badge
          className={cn(
            "text-white",
            STAGE_COLORS[lead.stage as LeadStage] ?? "bg-gray-400"
          )}
        >
          {STAGE_LABELS[lead.stage] ?? lead.stage}
        </Badge>
        <div className="ml-auto">
          <Button variant="destructive" size="sm" onClick={handleDelete}>
            <Trash2 className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Delete</span>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Contact Info */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("contactInfo")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t("phone")}</span>
                <span className="font-medium">{lead.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t("email")}</span>
                <span className="font-medium">{lead.email ?? "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t("source")}</span>
                <Badge variant="outline">{lead.source}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t("score")}</span>
                <span className="font-medium">
                  {lead.qualificationScore != null
                    ? `${lead.qualificationScore}%`
                    : "—"}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("stage")}</CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={lead.stage} onValueChange={handleStageChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(STAGE_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        </div>

        {/* Conversation + Timeline */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("conversation")}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {t("noConversation")}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("timeline")}</CardTitle>
            </CardHeader>
            <CardContent>
              {!timeline || timeline.length === 0 ? (
                <p className="text-sm text-muted-foreground">No activity yet</p>
              ) : (
                <div className="space-y-3">
                  {timeline.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-start gap-3 text-sm"
                    >
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                      <div>
                        <p>
                          {entry.fromStatus ? (
                            <>
                              <span className="font-medium">
                                {STAGE_LABELS[entry.fromStatus] ?? entry.fromStatus}
                              </span>
                              {" → "}
                            </>
                          ) : (
                            "Created as "
                          )}
                          <span className="font-medium">
                            {STAGE_LABELS[entry.toStatus] ?? entry.toStatus}
                          </span>
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(entry.createdAt).toLocaleString()}
                          {entry.changedBy && ` by ${entry.changedBy}`}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
