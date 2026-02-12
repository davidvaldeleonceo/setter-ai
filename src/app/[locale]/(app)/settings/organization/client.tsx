"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Save, Check } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useMutation } from "@tanstack/react-query";

interface OrganizationClientProps {
  teamId: string;
  initialName: string;
  initialTimezone: string;
}

export function OrganizationClient({
  teamId,
  initialName,
  initialTimezone,
}: OrganizationClientProps) {
  const t = useTranslations("settings");
  const [name, setName] = useState(initialName);
  const [timezone, setTimezone] = useState(initialTimezone);
  const [saved, setSaved] = useState(false);

  const mutation = useMutation({
    mutationFn: async (data: { name: string; timezone: string }) => {
      const res = await fetch("/api/team/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamId, ...data }),
      });
      if (!res.ok) throw new Error("Failed to save");
      return res.json();
    },
    onSuccess: () => {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    },
  });

  const TIMEZONES = [
    "UTC",
    "America/New_York",
    "America/Chicago",
    "America/Denver",
    "America/Los_Angeles",
    "America/Mexico_City",
    "America/Bogota",
    "America/Sao_Paulo",
    "America/Argentina/Buenos_Aires",
    "Europe/London",
    "Europe/Madrid",
    "Europe/Berlin",
    "Asia/Dubai",
    "Asia/Kolkata",
    "Asia/Tokyo",
    "Australia/Sydney",
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("organization")}</CardTitle>
        <CardDescription>
          {t("organizationDescription")}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>{t("organizationName")}</Label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("organizationPlaceholder")}
          />
        </div>
        <div className="space-y-2">
          <Label>{t("timezone")}</Label>
          <Select value={timezone} onValueChange={setTimezone}>
            <SelectTrigger>
              <SelectValue placeholder={t("timezonePlaceholder")} />
            </SelectTrigger>
            <SelectContent>
              {TIMEZONES.map((tz) => (
                <SelectItem key={tz} value={tz}>
                  {tz}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {mutation.error && (
          <p className="text-sm text-destructive">{t("failedToSave")}</p>
        )}
        <Button
          onClick={() => mutation.mutate({ name, timezone })}
          disabled={mutation.isPending}
        >
          {saved ? (
            <>
              <Check className="mr-2 h-4 w-4" /> {t("saved")}
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              {mutation.isPending ? t("saving") : t("saveSettings")}
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
