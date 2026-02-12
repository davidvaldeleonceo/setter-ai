"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

const settingsNavItems = [
  { key: "organization" as const, href: "/settings/organization" },
  { key: "whatsapp" as const, href: "/settings/whatsapp" },
  { key: "qualification" as const, href: "/settings/qualification" },
  { key: "integrations" as const, href: "/settings/integrations" },
  { key: "notifications" as const, href: "/settings/notifications" },
  { key: "calendar" as const, href: "/settings/calendar" },
  { key: "resources" as const, href: "/settings/resources" },
];

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = useTranslations("settings");
  const pathname = usePathname();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t("title")}</h1>
      <div className="flex flex-col gap-6 lg:flex-row">
        <nav className="flex gap-1 overflow-x-auto lg:w-48 lg:shrink-0 lg:flex-col">
          {settingsNavItems.map((item) => {
            const isActive = pathname.includes(item.href);
            return (
              <Link
                key={item.key}
                href={item.href}
                className={cn(
                  "whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {t(item.key)}
              </Link>
            );
          })}
        </nav>
        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
}
