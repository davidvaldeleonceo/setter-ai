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
    if (!confirm("Are you sure you want to delete this integration?")) return;
    await deleteIntegration.mutateAsync({ id, teamId });
  };

  const handleRegenerate = async (id: string) => {
    if (!confirm("Regenerating the secret will invalidate the current webhook. Continue?")) return;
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
              Connect forms to automatically receive leads via webhooks.
            </CardDescription>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add integration
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add form integration</DialogTitle>
                <DialogDescription>
                  Select a form provider and configure field mapping.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Provider</Label>
                  <Select value={provider} onValueChange={setProvider}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a provider" />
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
                  <Label>Label (optional)</Label>
                  <Input
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    placeholder="e.g. Main lead form"
                  />
                </div>

                <div className="space-y-3 rounded-lg border p-4">
                  <p className="text-sm font-medium">Field Mapping</p>
                  <p className="text-xs text-muted-foreground">
                    Map your form field names to lead fields. The adapter will
                    auto-detect common names, but you can override here.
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
                  Cancel
                </Button>
                <Button
                  onClick={handleCreate}
                  disabled={!provider || createIntegration.isPending}
                >
                  {createIntegration.isPending ? "Creating..." : "Create"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>

        <CardContent>
          {!integrations || integrations.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No form integrations configured yet. Add a Tally, Typeform,
              JotForm, or Google Forms integration to start receiving leads
              automatically.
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
                          onClick={() => handleRegenerate(integration.id)}
                          title="Regenerate secret"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive"
                          onClick={() => handleDelete(integration.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">
                        Webhook URL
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
                      Created{" "}
                      {new Date(integration.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
