"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { BriefcaseIcon, SearchIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Role } from "../types";
import { useT } from "#i18n";

const ROLES = [
  { role: "jobseeker", label: "Find work", icon: SearchIcon, register: "/jobseeker-register", login: "/jobseeker-login" },
  { role: "employer", label: "Hire people", icon: BriefcaseIcon, register: "/employer-register", login: "/login" },
] as const;

export function RoleSwitch({ role: current, page }: { role: Role; page: "login" | "register" }) {
  const tr = useT();
  const router = useRouter();
  return (
    <nav aria-label={tr("Account type")} className="grid grid-cols-2 gap-1 rounded-2xl bg-muted p-1.5">
      {ROLES.map(({ role, label, icon: Icon, [page]: href }) => (
        <Link
          key={role}
          href={href}
          aria-current={role === current ? "page" : undefined}
          onClick={(event) => {
            // Keep query values, such as a referral code, when switching.
            if (!window.location.search || event.metaKey || event.ctrlKey || event.shiftKey) return;
            event.preventDefault();
            router.push(href + window.location.search);
          }}
          className={cn(
            "flex items-center justify-center gap-2 rounded-xl px-2 py-3 text-sm sm:px-3 md:py-2.5 font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
            role === current ? "bg-background text-primary shadow-md shadow-primary-900/5" : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Icon aria-hidden className="size-4" />
          {tr(label)}
        </Link>
      ))}
    </nav>
  );
}
