"use client";

import { useState } from "react";
import { MenuIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useT } from "#i18n";
import { LanguageSwitch } from "@/i18n/language-switch";

export function MobileNav({ links, account }: { links: React.ReactNode; account: React.ReactNode }) {
  const tr = useT();
  const [open, setOpen] = useState(false);
  const closeOnLink = (e: React.MouseEvent) => {
    if (e.target instanceof Element && e.target.closest("a")) setOpen(false);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon-lg" className="xl:hidden" aria-label={tr("Open menu")}>
          <MenuIcon className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="uppercase">{tr("Menu")}</SheetTitle>
          <SheetDescription className="sr-only">{tr("Site pages and account links")}</SheetDescription>
        </SheetHeader>
        <nav aria-label={tr("Mobile")} className="flex flex-col px-4" onClick={closeOnLink}>{links}</nav>
        <div className="mt-auto flex flex-col gap-2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] tracking-[0.02em] uppercase" onClick={closeOnLink}>
          {account}
          <LanguageSwitch className="h-12 justify-center border" />
        </div>
      </SheetContent>
    </Sheet>
  );
}
