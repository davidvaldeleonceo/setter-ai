"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  LayoutDashboard,
  Kanban,
  MessageSquare,
  Calendar,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { key: "dashboard" as const, href: "/dashboard", icon: LayoutDashboard },
  { key: "pipeline" as const, href: "/pipeline", icon: Kanban },
  { key: "conversations" as const, href: "/conversations", icon: MessageSquare },
  { key: "appointments" as const, href: "/appointments", icon: Calendar },
  { key: "settings" as const, href: "/settings/organization", icon: Settings },
];

export function MobileNav({ locale }: { locale: string }) {
  const t = useTranslations("nav");
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around border-t bg-background px-2 py-1 md:hidden">
      {navItems.map((item) => {
        const href = `/${locale}${item.href}`;
        const isActive = pathname.startsWith(href);
        const Icon = item.icon;

        return (
          <Link
            key={item.key}
            href={href}
            className={cn(
              "flex flex-col items-center gap-0.5 rounded-lg px-3 py-1.5 text-xs transition-colors",
              isActive
                ? "text-primary"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Icon className="h-5 w-5" />
            <span>{t(item.key)}</span>
          </Link>
        );
      })}
    </nav>
  );
}
