"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  Plus,
  Copy,
  Trash2,
  RefreshCw,
  Check,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useFormIntegrations,
  useCreateFormIntegration,
  useDeleteFormIntegration,
  useRegenerateWebhookSecret,
} from "@/hooks/use-form-integrations";
import { ConfirmDialog } from "@/components/confirm-dialog";

const PROVIDERS = [
  {
    value: "tally",
    label: "Tally",
    description: "Connect your Tally forms",
  },
  {
    value: "typeform",
    label: "Typeform",
    description: "Connect your Typeform forms",
  },
  {
    value: "jotform",
    label: "JotForm",
    description: "Connect your JotForm forms",
  },
  {
    value: "google_forms",
    label: "Google Forms",
    description: "Connect via Apps Script webhook",
  },
] as const;

interface IntegrationsClientProps {
  teamId: string;
}

export function IntegrationsClient({ teamId }: IntegrationsClientProps) {
  const t = useTranslations("settings");
  const tc = useTranslations("common");
  const { data: integrations, isLoading } = useFormIntegrations(teamId);
  const createIntegration = useCreateFormIntegration();
  const deleteIntegration = useDeleteFormIntegration();
  const regenerateSecret = useRegenerateWebhookSecret();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [provider, setProvider] = useState<string>("");
  const [label, setLabel] = useState("");
  const [nameMapping, setNameMapping] = useState("name");
  const [phoneMapping, setPhoneMapping] = useState("phone");
  const [emailMapping, setEmailMapping] = useState("email");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [regenerateTarget, setRegenerateTarget] = useState<string | null>(null);

  const handleCreate = async () => {
    if (!provider) return;

    await createIntegration.mutateAsync({
      teamId,
      provider: provider as "tally" | "typeform" | "google_forms" | "jotform",
      label: label || undefined,
      fieldMapping: {
        name: nameMapping,
        phone: phoneMapping,
        email: emailMapping,
      },
    });

    setProvider("");
    setLabel("");
    setNameMapping("name");
    setPhoneMapping("phone");
    setEmailMapping("email");
    setDialogOpen(false);
  };

  const handleDelete = async (id: string) => {
    await deleteIntegration.mutateAsync({ id, teamId });
  };

  const handleRegenerate = async (id: string) => {
    await regenerateSecret.mutateAsync({ id, teamId });
  };

  const copyWebhookUrl = (integrationId: string) => {
    const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
    const url = `${baseUrl}/api/webhooks/forms/${integrationId}`;
    navigator.clipboard.writeText(url);
    setCopiedId(integrationId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>{t("integrations")}</CardTitle>
            <CardDescription>
              {t("integrationsDescription")}
            </CardDescription>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                {t("addIntegration")}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t("addIntegrationTitle")}</DialogTitle>
                <DialogDescription>
                  {t("addIntegrationDescription")}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>{t("provider")}</Label>
                  <Select value={provider} onValueChange={setProvider}>
                    <SelectTrigger>
                      <SelectValue placeholder={t("selectProvider")} />
                    </SelectTrigger>
                    <SelectContent>
                      {PROVIDERS.map((p) => (
                        <SelectItem key={p.value} value={p.value}>
                          {p.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>{t("labelOptional")}</Label>
                  <Input
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    placeholder={t("labelPlaceholder")}
                  />
                </div>

                <div className="space-y-3 rounded-lg border p-4">
                  <p className="text-sm font-medium">{t("fieldMapping")}</p>
                  <p className="text-xs text-muted-foreground">
                    {t("fieldMappingHelp")}
                  </p>
                  <div className="grid gap-3">
                    <div className="flex items-center gap-2">
                      <Label className="w-16 text-xs">Name</Label>
                      <Input
                        value={nameMapping}
                        onChange={(e) => setNameMapping(e.target.value)}
                        className="h-8 text-sm"
                        placeholder="name"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Label className="w-16 text-xs">Phone</Label>
                      <Input
                        value={phoneMapping}
                        onChange={(e) => setPhoneMapping(e.target.value)}
                        className="h-8 text-sm"
                        placeholder="phone"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Label className="w-16 text-xs">Email</Label>
                      <Input
                        value={emailMapping}
                        onChange={(e) => setEmailMapping(e.target.value)}
                        className="h-8 text-sm"
                        placeholder="email"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                >
                  {tc("cancel")}
                </Button>
                <Button
                  onClick={handleCreate}
                  disabled={!provider || createIntegration.isPending}
                >
                  {createIntegration.isPending ? t("creating") : tc("create")}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>

        <CardContent>
          {!integrations || integrations.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              {t("noIntegrations")}
            </p>
          ) : (
            <div className="space-y-4">
              {integrations.map((integration) => {
                const providerInfo = PROVIDERS.find(
                  (p) => p.value === integration.provider
                );
                const baseUrl =
                  typeof window !== "undefined"
                    ? window.location.origin
                    : "";
                const webhookUrl = `${baseUrl}/api/webhooks/forms/${integration.id}`;

                return (
                  <div
                    key={integration.id}
                    className="rounded-lg border p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">
                          {providerInfo?.label ?? integration.provider}
                        </Badge>
                        {integration.label && (
                          <span className="text-sm font-medium">
                            {integration.label}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => setRegenerateTarget(integration.id)}
                          title={t("regenerateSecret")}
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive"
                          onClick={() => setDeleteTarget(integration.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">
                        {t("webhookUrl")}
                      </Label>
                      <div className="flex items-center gap-2">
                        <code className="flex-1 truncate rounded bg-muted px-2 py-1 text-xs">
                          {webhookUrl}
                        </code>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-7 w-7 shrink-0"
                          onClick={() => copyWebhookUrl(integration.id)}
                        >
                          {copiedId === integration.id ? (
                            <Check className="h-3 w-3 text-green-600" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </Button>
                      </div>
                    </div>

                    <div className="text-xs text-muted-foreground">
                      Field mapping:{" "}
                      {Object.entries(
                        (integration.fieldMapping as Record<string, string>) ?? {}
                      )
                        .map(([k, v]) => `${k}→${v}`)
                        .join(", ") || "auto-detect"}
                    </div>

                    <div className="text-xs text-muted-foreground">
                      {t("created")}{" "}
                      {new Date(integration.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={tc("delete")}
        description={t("deleteIntegrationConfirm")}
        confirmLabel={tc("delete")}
        cancelLabel={tc("cancel")}
        onConfirm={() => {
          if (deleteTarget) handleDelete(deleteTarget);
          setDeleteTarget(null);
        }}
      />

      <ConfirmDialog
        open={!!regenerateTarget}
        onOpenChange={(open) => !open && setRegenerateTarget(null)}
        title={t("regenerateSecret")}
        description={t("regenerateConfirm")}
        confirmLabel={tc("confirm")}
        cancelLabel={tc("cancel")}
        variant="default"
        onConfirm={() => {
          if (regenerateTarget) handleRegenerate(regenerateTarget);
          setRegenerateTarget(null);
        }}
      />
    </div>
  );
}
