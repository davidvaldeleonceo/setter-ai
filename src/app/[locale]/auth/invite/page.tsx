"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Zap, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { organization, useSession } from "@/lib/auth/client";

type InviteState = "loading" | "ready" | "accepting" | "accepted" | "error";

export default function InvitePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const t = useTranslations("auth");
  const searchParams = useSearchParams();
  const router = useRouter();
  const { data: session } = useSession();
  const [state, setState] = useState<InviteState>("loading");
  const [error, setError] = useState<string | null>(null);
  const [orgName, setOrgName] = useState<string>("");
  const [locale, setLocale] = useState("en");

  const invitationId = searchParams.get("id");

  useEffect(() => {
    params.then((p) => setLocale(p.locale));
  }, [params]);

  useEffect(() => {
    if (!invitationId) {
      setState("error");
      setError("No invitation ID provided");
      return;
    }

    // Load invitation details
    organization
      .getInvitation({ query: { id: invitationId } })
      .then((result) => {
        if (result.data) {
          setOrgName(result.data.organizationName);
          setState("ready");
        } else {
          setState("error");
          setError("Invitation not found or expired");
        }
      })
      .catch(() => {
        setState("error");
        setError("Failed to load invitation");
      });
  }, [invitationId]);

  const handleAccept = async () => {
    if (!invitationId) return;

    setState("accepting");
    try {
      await organization.acceptInvitation({ invitationId });
      setState("accepted");
      setTimeout(() => {
        router.push(`/${locale}/dashboard`);
      }, 1500);
    } catch (err) {
      setState("error");
      setError("Failed to accept invitation");
    }
  };

  const handleDecline = async () => {
    if (!invitationId) return;

    try {
      await organization.rejectInvitation({ invitationId });
      router.push(`/${locale}/auth/sign-in`);
    } catch {
      // Redirect anyway
      router.push(`/${locale}/auth/sign-in`);
    }
  };

  // If not logged in, redirect to sign-in with a return URL
  useEffect(() => {
    if (session === null && state !== "loading") {
      const returnUrl = encodeURIComponent(
        `/auth/invite?id=${invitationId}`
      );
      router.push(`/${locale}/auth/sign-in?callbackURL=${returnUrl}`);
    }
  }, [session, state, invitationId, locale, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
            <Zap className="h-6 w-6 text-primary-foreground" />
          </div>
          <CardTitle className="text-2xl">{t("acceptInvite")}</CardTitle>
          <CardDescription>
            {state === "ready" && orgName
              ? `${t("inviteDescription")} — ${orgName}`
              : t("inviteDescription")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {state === "loading" && (
            <div className="flex justify-center py-4">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          )}
          {state === "accepted" && (
            <div className="flex flex-col items-center gap-2 py-4">
              <CheckCircle2 className="h-8 w-8 text-green-600" />
              <p className="text-sm text-muted-foreground">
                Redirecting to dashboard...
              </p>
            </div>
          )}
          {state === "error" && (
            <div className="flex flex-col items-center gap-2 py-4">
              <XCircle className="h-8 w-8 text-destructive" />
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}
        </CardContent>
        {state === "ready" && (
          <CardFooter className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={handleDecline}
            >
              Decline
            </Button>
            <Button className="flex-1" onClick={handleAccept}>
              {t("acceptInvite")}
            </Button>
          </CardFooter>
        )}
        {state === "accepting" && (
          <CardFooter>
            <Button className="w-full" disabled>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {t("acceptInvite")}
            </Button>
          </CardFooter>
        )}
      </Card>
    </div>
  );
}
