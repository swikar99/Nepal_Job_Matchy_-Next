"use client";

import { LanguagesIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useT } from "./client";
import { LANG_COOKIE, LANG_NAMES, stripLang } from "./config";

/** Switches language and stays on the same page. */
export function LanguageSwitch({ className, dark, short }: { className?: string; dark?: boolean; short?: boolean }) {
  const { lang } = useT();
  const next = lang === "en" ? "ne" : "en";
  return (
    <button
      type="button"
      lang={next}
      aria-label={next === "ne" ? "नेपालीमा हेर्नुहोस्" : "View in English"}
      onClick={() => {
        document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
        // A full load, so nothing kept from the other language is reused.
        const path = stripLang(window.location.pathname);
        window.location.assign(path + window.location.search + window.location.hash);
      }}
      className={cn(
        "flex h-10 items-center gap-1.5 rounded-full max-md:min-h-11 px-3 text-[0.95rem] font-semibold normal-case whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        dark ? "text-primary-100 hover:bg-white/10 hover:text-white" : "text-foreground/80 hover:bg-primary-50 hover:text-primary",
        className,
      )}
    >
      <LanguagesIcon aria-hidden className={cn("size-5", short && "max-sm:hidden")} /> {short ? <><span className="sm:hidden">{next === "ne" ? "ने" : "EN"}</span><span className="max-sm:hidden">{LANG_NAMES[next]}</span></> : LANG_NAMES[next]}
    </button>
  );
}
