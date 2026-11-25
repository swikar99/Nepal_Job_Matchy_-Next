"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { stripLang } from "@/i18n/config";
import { cn } from "@/lib/utils";
import { useT } from "#i18n";

const TABS = [["Billing", "/settings/billing"], ["Notifications", "/settings/notifications"], ["Security", "/settings/security"]];

export function SettingsTabs() {
  const tr = useT();
  const pathname = stripLang(usePathname());
  return (
    <nav aria-label={tr("Settings")} className="mb-6 flex gap-2 overflow-x-auto pb-1">
      {TABS.map(([label, href]) => (
        <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}
          className={cn("shrink-0 rounded-full border px-4 py-2 font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50", pathname === href ? "border-primary bg-primary text-white" : "bg-card hover:bg-primary-50")}>{tr(label)}</Link>
      ))}
    </nav>
  );
}
