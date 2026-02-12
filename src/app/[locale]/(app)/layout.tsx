import { TooltipProvider } from "@/components/ui/tooltip";
import { Providers } from "@/components/providers";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { AppShell } from "@/components/layout/app-shell";

export default async function AppLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  return (
    <Providers>
      <TooltipProvider delayDuration={0}>
        <div className="min-h-screen bg-background">
          <Sidebar locale={locale} />
          <Topbar locale={locale} />
          <AppShell>{children}</AppShell>
          <MobileNav locale={locale} />
        </div>
      </TooltipProvider>
    </Providers>
  );
}
