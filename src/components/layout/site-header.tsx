import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { LanguageSwitch } from "@/i18n/language-switch";
import { AccountLinks, AccountMenu, SignedOutLinks, SignedOutMenu } from "./account-links";
import { Container } from "./container";
import { MobileNav } from "./mobile-nav";
import { MainNav, MobileLinks } from "./role-nav";
import { useT } from "#i18n";

export function SiteHeader() {
  const tr = useT();
  return (
    <header className="sticky top-0 z-40 border-b border-primary-900/5 bg-background/90 backdrop-blur-md">
      <Container className="flex h-18 items-center justify-between gap-4">
        <Link href="/" aria-label={tr("JOB MATCHY Nepal home")} className="shrink-0">
          <Image src="/images/logo.webp" alt="" width={473} height={173} preload className="h-10 w-auto" />
        </Link>
        <nav aria-label={tr("Main")} className="hidden xl:block">
          <MainNav />
        </nav>
        <div className="flex items-center gap-2 uppercase max-[22rem]:gap-1 **:data-[slot=button]:text-[0.95rem] **:data-[slot=button]:font-semibold **:data-[slot=button]:tracking-[0.02em] min-[90rem]:**:data-[slot=button]:text-base">
          <LanguageSwitch short className="max-sm:size-10 max-sm:justify-center max-sm:px-0 max-[22rem]:hidden" />
          <Suspense fallback={<SignedOutLinks />}><AccountLinks /></Suspense>
          <MobileNav links={<MobileLinks />} account={<Suspense fallback={<SignedOutMenu />}><AccountMenu /></Suspense>} />
        </div>
      </Container>
    </header>
  );
}
