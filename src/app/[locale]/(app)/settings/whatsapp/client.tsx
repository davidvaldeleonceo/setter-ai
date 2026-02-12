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
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getTeamSettings, updateWhatsAppSettings } from "@/actions/team-settings";

interface WhatsAppSettingsClientProps {
  teamId: string;
}

export function WhatsAppSettingsClient({ teamId }: WhatsAppSettingsClientProps) {
  const t = useTranslations("settings");
  const queryClient = useQueryClient();
  const { data: settings } = useQuery({
    queryKey: ["team-settings", teamId],
    queryFn: () => getTeamSettings(teamId),
    enabled: !!teamId,
  });

  const [phoneNumberId, setPhoneNumberId] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (settings) {
      setPhoneNumberId(settings.whatsappPhoneNumberId ?? "");
      setApiKey(settings.whatsappApiKey ?? "");
    }
  }, [settings]);

  const mutation = useMutation({
    mutationFn: updateWhatsAppSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-settings", teamId] });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    },
  });

  const handleSave = () => {
    mutation.mutate({
      teamId,
      whatsappPhoneNumberId: phoneNumberId,
      whatsappApiKey: apiKey,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("whatsapp")}</CardTitle>
        <CardDescription>
          {t("whatsappDescription")}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>{t("phoneNumberId")}</Label>
          <Input
            value={phoneNumberId}
            onChange={(e) => setPhoneNumberId(e.target.value)}
            placeholder={t("phoneNumberIdPlaceholder")}
          />
        </div>
        <div className="space-y-2">
          <Label>{t("apiKey")}</Label>
          <Input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder={t("apiKeyPlaceholder")}
          />
        </div>
        {mutation.error && (
          <p className="text-sm text-destructive">
            {mutation.error.message ?? t("failedToSave")}
          </p>
        )}
        <Button onClick={handleSave} disabled={mutation.isPending}>
          {saved ? (
            <>
              <Check className="mr-2 h-4 w-4" /> {t("saved")}
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              {mutation.isPending ? t("saving") : t("saveWhatsApp")}
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
