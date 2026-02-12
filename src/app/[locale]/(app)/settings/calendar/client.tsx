"use client";

import { useTranslations } from "next-intl";
import { Calendar, Check, ExternalLink } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface CalendarSettingsClientProps {
  teamId: string;
}

export function CalendarSettingsClient({
  teamId,
}: CalendarSettingsClientProps) {
  const t = useTranslations("settings");

  const googleConfigured = !!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const outlookConfigured = !!process.env.NEXT_PUBLIC_MICROSOFT_CLIENT_ID;

  const handleGoogleConnect = () => {
    const redirectUri = `${window.location.origin}/api/calendar/google/callback`;
    const state = encodeURIComponent(JSON.stringify({ teamId }));
    const params = new URLSearchParams({
      client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "",
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "https://www.googleapis.com/auth/calendar",
      access_type: "offline",
      prompt: "consent",
      state,
    });
    window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
  };

  const handleOutlookConnect = () => {
    const redirectUri = `${window.location.origin}/api/calendar/outlook/callback`;
    const state = encodeURIComponent(JSON.stringify({ teamId }));
    const params = new URLSearchParams({
      client_id: process.env.NEXT_PUBLIC_MICROSOFT_CLIENT_ID ?? "",
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "Calendars.ReadWrite offline_access",
      state,
    });
    window.location.href = `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?${params}`;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("calendar")}</CardTitle>
        <CardDescription>
          Connect your calendar to automatically create events for scheduled
          appointments.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Google Calendar */}
        <div className="flex items-center justify-between rounded-lg border p-4">
          <div className="flex items-center gap-3">
            <Calendar className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="font-medium">Google Calendar</p>
              <p className="text-sm text-muted-foreground">
                {googleConfigured
                  ? "Create Google Meet links automatically"
                  : "Configure GOOGLE_CLIENT_ID to enable"}
              </p>
            </div>
          </div>
          {googleConfigured ? (
            <Button variant="outline" onClick={handleGoogleConnect}>
              <ExternalLink className="mr-2 h-4 w-4" />
              Connect
            </Button>
          ) : (
            <Badge variant="secondary">Not configured</Badge>
          )}
        </div>

        {/* Outlook Calendar */}
        <div className="flex items-center justify-between rounded-lg border p-4">
          <div className="flex items-center gap-3">
            <Calendar className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="font-medium">Outlook Calendar</p>
              <p className="text-sm text-muted-foreground">
                {outlookConfigured
                  ? "Create Teams meeting links automatically"
                  : "Configure MICROSOFT_CLIENT_ID to enable"}
              </p>
            </div>
          </div>
          {outlookConfigured ? (
            <Button variant="outline" onClick={handleOutlookConnect}>
              <ExternalLink className="mr-2 h-4 w-4" />
              Connect
            </Button>
          ) : (
            <Badge variant="secondary">Not configured</Badge>
          )}
        </div>

        <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
          <p className="font-medium">Setup Instructions</p>
          <ol className="mt-2 list-inside list-decimal space-y-1">
            <li>
              Create OAuth credentials in the Google Cloud Console or Azure
              Portal
            </li>
            <li>
              Add the client ID and secret to your environment variables
            </li>
            <li>
              Set the redirect URI to{" "}
              <code className="rounded bg-muted px-1">
                {typeof window !== "undefined"
                  ? window.location.origin
                  : "https://yourdomain.com"}
                /api/calendar/[provider]/callback
              </code>
            </li>
            <li>Click Connect to authorize access</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  );
}
