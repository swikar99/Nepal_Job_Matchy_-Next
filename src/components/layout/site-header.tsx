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
      <Container className="flex h-18 items-center justify-between gap-2 sm:gap-4">
        <Link href="/" aria-label={tr("JOB MATCHY Nepal home")} className="flex min-h-11 shrink-0 items-center">
          <Image src="/images/logo.webp" alt="" width={473} height={173} preload className="h-10 w-auto max-[22rem]:h-9" />
        </Link>
        <nav aria-label={tr("Main")} className="hidden xl:block">
          <MainNav />
        </nav>
        <div className="group/bar flex items-center gap-1 uppercase sm:gap-2 xl:gap-1.5 2xl:gap-2 **:data-[slot=button]:text-sm **:data-[slot=button]:font-semibold **:data-[slot=button]:tracking-[0.01em] xl:**:data-[slot=button]:text-[0.8125rem] min-[85rem]:**:data-[slot=button]:text-sm 2xl:**:data-[slot=button]:text-[0.9375rem]">
          <LanguageSwitch short className="text-sm max-md:h-11 max-sm:w-11 max-sm:border max-sm:justify-center max-sm:px-0 xl:px-2 2xl:px-3 max-[24rem]:group-has-[[data-account=out]]/bar:hidden max-[27rem]:group-has-[[data-account=in]]/bar:hidden" />
          <Suspense fallback={<SignedOutLinks />}><AccountLinks /></Suspense>
          <MobileNav links={<MobileLinks />} account={<Suspense fallback={<SignedOutMenu />}><AccountMenu /></Suspense>} />
        </div>
      </Container>
    </header>
  );
}
