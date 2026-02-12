"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Bell, Plus, Trash2, Save, Check } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getNotificationSettings,
  saveNotificationSetting,
  deleteNotificationSetting,
} from "@/actions/notifications";

const EVENT_KEYS = [
  "lead_created",
  "lead_qualified",
  "lead_disqualified",
  "appointment_scheduled",
  "appointment_cancelled",
  "human_takeover_requested",
] as const;

interface NotificationsClientProps {
  teamId: string;
}

export function NotificationsClient({ teamId }: NotificationsClientProps) {
  const t = useTranslations("settings");
  const queryClient = useQueryClient();

  const { data: settings, isLoading } = useQuery({
    queryKey: ["notification-settings", teamId],
    queryFn: () => getNotificationSettings(teamId),
    enabled: !!teamId,
  });

  const [webhookUrl, setWebhookUrl] = useState("");
  const [saved, setSaved] = useState(false);

  const saveMutation = useMutation({
    mutationFn: saveNotificationSetting,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["notification-settings", teamId],
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: ({ id }: { id: string }) =>
      deleteNotificationSetting(id, teamId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["notification-settings", teamId],
      });
    },
  });

  // Load webhook URL from first existing setting
  useEffect(() => {
    if (settings && settings.length > 0) {
      const config = settings[0].config as { webhookUrl?: string };
      if (config?.webhookUrl) setWebhookUrl(config.webhookUrl);
    }
  }, [settings]);

  const enabledEvents = new Set(settings?.map((s) => s.event) ?? []);

  const handleToggle = async (event: string, enabled: boolean) => {
    if (enabled) {
      if (!webhookUrl) return;
      await saveMutation.mutateAsync({
        teamId,
        event: event as (typeof EVENT_KEYS)[number],
        channel: "slack",
        config: { webhookUrl },
      });
    } else {
      const setting = settings?.find((s) => s.event === event);
      if (setting) {
        await deleteMutation.mutateAsync({ id: setting.id });
      }
    }
  };

  const handleSaveUrl = async () => {
    // Update all existing settings with the new webhook URL
    for (const setting of settings ?? []) {
      await saveMutation.mutateAsync({
        teamId,
        event: setting.event,
        channel: "slack",
        config: { webhookUrl },
      });
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (isLoading) {
    return <Skeleton className="h-64 w-full" />;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{t("notifications")}</CardTitle>
          <CardDescription>
            {t("notificationsDescription")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Webhook URL */}
          <div className="space-y-2">
            <Label>{t("slackWebhookUrl")}</Label>
            <div className="flex gap-2">
              <Input
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                placeholder={t("slackWebhookPlaceholder")}
                className="flex-1"
              />
              <Button
                variant="outline"
                onClick={handleSaveUrl}
                disabled={!webhookUrl || saveMutation.isPending}
              >
                {saved ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              {t("slackWebhookHelp")}
            </p>
          </div>

          {/* Event toggles */}
          <div className="space-y-3">
            <Label>{t("events")}</Label>
            {EVENT_KEYS.map((eventKey) => (
              <div
                key={eventKey}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <div className="flex items-center gap-3">
                  <Bell className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{t(`eventLabels.${eventKey}`)}</span>
                </div>
                <Switch
                  checked={enabledEvents.has(eventKey)}
                  onCheckedChange={(checked) =>
                    handleToggle(eventKey, checked)
                  }
                  disabled={!webhookUrl}
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
