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

const EVENTS = [
  { value: "lead_created", label: "New Lead Created" },
  { value: "lead_qualified", label: "Lead Qualified" },
  { value: "lead_disqualified", label: "Lead Disqualified" },
  { value: "appointment_scheduled", label: "Appointment Scheduled" },
  { value: "appointment_cancelled", label: "Appointment Cancelled" },
  { value: "human_takeover_requested", label: "Human Takeover Requested" },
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
        event: event as (typeof EVENTS)[number]["value"],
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
            Configure Slack notifications for lead events.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Webhook URL */}
          <div className="space-y-2">
            <Label>Slack Webhook URL</Label>
            <div className="flex gap-2">
              <Input
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                placeholder="https://hooks.slack.com/services/..."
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
              Create an incoming webhook in your Slack workspace settings.
            </p>
          </div>

          {/* Event toggles */}
          <div className="space-y-3">
            <Label>Events</Label>
            {EVENTS.map((event) => (
              <div
                key={event.value}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <div className="flex items-center gap-3">
                  <Bell className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{event.label}</span>
                </div>
                <Switch
                  checked={enabledEvents.has(event.value)}
                  onCheckedChange={(checked) =>
                    handleToggle(event.value, checked)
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
