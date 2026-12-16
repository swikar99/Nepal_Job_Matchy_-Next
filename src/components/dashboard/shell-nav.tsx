"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LogOutIcon, MenuIcon } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { LogOutForm } from "@/features/session/log-out-form";
import type { Role } from "@/lib/auth/tokens";
import { LanguageSwitch } from "@/i18n/language-switch";
import { stripLang } from "@/i18n/config";
import { cn } from "@/lib/utils";
import { NAV } from "./nav";
import { useT } from "#i18n";

// On short screens the side menu fits without scrolling to Log out.
const SHORT = "[@media(max-height:50rem)]:py-1.5";

const under = (pathname: string | undefined, href: string) => pathname === href || pathname?.startsWith(`${href}/`);
const isOn = (pathname: string | undefined, item: { href: string; also?: string }) => under(pathname, item.href) || (item.also !== undefined && under(pathname, item.also));

function Links({ role, pathname, onPick, dark }: { role: Role; pathname?: string; onPick?: () => void; dark?: boolean }) {
  const tr = useT();
  return (
    <ul className="space-y-1">
      {NAV[role].map((item) => {
        const { label, href, icon: Icon } = item;
        const on = isOn(pathname, item);
        return (
          <li key={href}>
            <Link href={href} onClick={onPick} aria-current={on ? "page" : undefined}
              className={cn(
                "flex items-center gap-3.5 rounded-2xl px-4 py-3 font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                dark && SHORT,
                on ? (dark ? "bg-accent text-primary-900" : "bg-primary text-white") : dark ? "text-primary-100 hover:bg-white/10 hover:text-white" : "text-foreground/80 hover:bg-primary-50 hover:text-primary",
              )}>
              <Icon aria-hidden className="size-3" /> {tr(label)}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function LogOut({ dark }: { dark?: boolean }) {
  const tr = useT();
  return (
    <LogOutForm>
      <button type="submit" className={cn("flex w-full items-center gap-3.5 rounded-2xl px-4 py-3 font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50", dark && SHORT, dark ? "text-primary-100 hover:bg-white/10 hover:text-white" : "text-foreground/75 hover:bg-destructive/10 hover:text-destructive")}>
        <LogOutIcon aria-hidden className="size-5" />{" "}{tr("Log out")}
      </button>
    </LogOutForm>
  );
}

export function SideNav({ role, current = true }: { role: Role; current?: boolean }) {
  return current ? <CurrentSideNav role={role} /> : <SideNavBody role={role} />;
}
const CurrentSideNav = ({ role }: { role: Role }) => <SideNavBody role={role} pathname={stripLang(usePathname())} />;
const SideNavBody = ({ role, pathname }: { role: Role; pathname?: string }) => {
  const tr = useT();
  return (
  <nav aria-label={tr("Dashboard")} className="w-full rounded-[2rem] bg-primary-900 p-4 text-white shadow-lift">
    <Links role={role} pathname={pathname} dark />
    <div className="mt-3 border-t border-white/15 pt-3"><LogOut dark /></div>
  </nav>
);
};

export function BottomNav({ role }: { role: Role }) {
  const tr = useT();
  const pathname = stripLang(usePathname());
  const [open, setOpen] = useState(false);
  const tabClass = "flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl py-2 text-[0.7rem] font-medium min-[24rem]:text-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/50";
  return (
    <nav aria-label={tr("Dashboard")} className="fixed inset-x-0 bottom-0 z-40 flex border-t bg-background/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm lg:hidden">
      {NAV[role].filter((item) => "tab" in item && item.tab).map((item) => {
        const { label, href, icon: Icon } = item;
        const on = isOn(pathname, item);
        return (
          <Link key={href} href={href} aria-current={on ? "page" : undefined} className={cn(tabClass, on ? "text-primary" : "text-muted-foreground")}>
            <span className={cn("flex h-8 w-full max-w-14 items-center justify-center rounded-full transition-colors", on && "bg-primary-100")}><Icon aria-hidden className="size-5.5" /></span> <span className="max-w-full truncate">{tr(label)}</span>
          </Link>
        );
      })}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger className={cn(tabClass, "text-muted-foreground")}><span className="flex h-8 w-full max-w-14 items-center justify-center"><MenuIcon aria-hidden className="size-5.5" /></span>{" "}<span className="max-w-full truncate">{tr("More")}</span></SheetTrigger>
        <SheetContent>
          <SheetHeader><SheetTitle>{tr("Menu")}</SheetTitle><SheetDescription className="sr-only">{tr("All pages")}</SheetDescription></SheetHeader>
          <div className="min-h-0 flex-1 overflow-y-auto px-3"><Links role={role} pathname={pathname} onPick={() => setOpen(false)} /></div>
          <div className="border-t p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"><LanguageSwitch className="mb-1 h-12 px-4" /><LogOut /></div>
        </SheetContent>
      </Sheet>
    </nav>
  );
}
