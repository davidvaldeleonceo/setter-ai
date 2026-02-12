"use client";

import { cn } from "@/lib/utils";
import { useSidebarStore } from "@/stores/sidebar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { collapsed } = useSidebarStore();

  return (
    <main
      className={cn(
        "min-h-screen pt-14 pb-16 md:pb-0 transition-all duration-200",
        collapsed ? "md:pl-16" : "md:pl-64"
      )}
    >
      <div className="p-4 sm:p-6">{children}</div>
    </main>
  );
}
