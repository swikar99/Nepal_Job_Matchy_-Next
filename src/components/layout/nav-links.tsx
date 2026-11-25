"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { stripLang } from "@/i18n/config";
import { cn } from "@/lib/utils";
import { useT } from "#i18n";

type Props = { links: readonly { label: string; href: string }[] };

export function NavList({ links, pathname }: Props & { pathname?: string }) {
  const tr = useT();
  return (
    <ul className="flex items-center 2xl:gap-1">
      {links.map(({ label, href }) => {
        const active = pathname === href || pathname?.startsWith(`${href}/`);
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "rounded-full px-2 py-2.5 text-sm font-semibold tracking-[0.01em] whitespace-nowrap uppercase transition-colors min-[90rem]:px-2.5 min-[90rem]:text-[0.9375rem] 2xl:px-3 min-[105rem]:px-3.5 min-[105rem]:text-base outline-none hover:bg-primary-50 hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50",
                active ? "bg-primary-50 text-primary" : "text-foreground/75",
              )}
            >
              {tr(label)}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function NavLinks({ links }: Props) {
  return <NavList links={links} pathname={stripLang(usePathname())} />;
}
