import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "landing" });

  const title = `SetterAI — ${t("hero.badge")}`;
  const description = t("hero.subtitle");

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      locale: locale === "es" ? "es_ES" : "en_US",
      siteName: "SetterAI",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    alternates: {
      languages: {
        en: "/en",
        es: "/es",
      },
    },
  };
}

export default async function MarketingLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations("landing");
  const tAuth = await getTranslations("auth");

  return (
    <div className="flex min-h-screen flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href={`/${locale}`} className="flex items-center gap-2">
            <Zap className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">SetterAI</span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
            <a href="#features" className="text-muted-foreground transition-colors hover:text-foreground">
              {t("nav.features")}
            </a>
            <a href="#how-it-works" className="text-muted-foreground transition-colors hover:text-foreground">
              {t("nav.howItWorks")}
            </a>
            <a href="#pricing" className="text-muted-foreground transition-colors hover:text-foreground">
              {t("nav.pricing")}
            </a>
          </nav>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild>
              <Link href={`/${locale}/auth/sign-in`}>{tAuth("signIn")}</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href={`/${locale}/auth/sign-up`}>{t("cta.getStarted")}</Link>
            </Button>
          </div>
        </div>
      </header>

      {children}

      {/* Footer */}
      <footer className="border-t bg-muted/30">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="grid gap-8 md:grid-cols-4">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                <span className="text-lg font-bold">SetterAI</span>
              </div>
              <p className="text-sm text-muted-foreground">
                {t("footer.description")}
              </p>
            </div>
            <div className="space-y-3">
              <h4 className="text-sm font-semibold">{t("footer.product")}</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#features" className="hover:text-foreground">{t("nav.features")}</a></li>
                <li><a href="#pricing" className="hover:text-foreground">{t("nav.pricing")}</a></li>
                <li><a href="#how-it-works" className="hover:text-foreground">{t("nav.howItWorks")}</a></li>
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="text-sm font-semibold">{t("footer.integrations")}</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>WhatsApp</li>
                <li>Google Calendar</li>
                <li>Outlook</li>
                <li>Slack</li>
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="text-sm font-semibold">{t("footer.formProviders")}</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>Tally</li>
                <li>Typeform</li>
                <li>JotForm</li>
                <li>Google Forms</li>
              </ul>
            </div>
          </div>
          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t pt-8 sm:flex-row">
            <p className="text-sm text-muted-foreground">
              &copy; {new Date().getFullYear()} SetterAI. {t("footer.rights")}
            </p>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <Link href={`/${locale}`} className="hover:text-foreground">
                {locale === "en" ? "Espa\u00f1ol" : "English"}
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
