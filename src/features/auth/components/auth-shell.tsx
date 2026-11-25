import { Suspense } from "react";
import { Container } from "@/components/layout/container";
import { Rings } from "@/components/marketing/rings";
import type { Role } from "../types";
import { AuthShowcase } from "./auth-showcase";
import { useT } from "#i18n";

const PANEL: Record<Role, { title: string; lead: string }> = {
  jobseeker: {
    title: "Your next job is a swipe away",
    lead: "No CV needed. Make a profile, match with employers and chat directly.",
  },
  employer: {
    title: "Meet the people you've been looking for",
    lead: "Post your first job free, see the best matches and talk to them today.",
  },
};

/** Shared frame for the login and register pages. */
export function AuthShell({ role, children }: { role: Role; children: React.ReactNode }) {
  const tr = useT();
  const { title, lead } = PANEL[role];
  return (
    <main className="flex flex-1 flex-col bg-background lg:justify-center lg:bg-[radial-gradient(60rem_40rem_at_15%_0%,var(--color-primary-100),transparent_70%),radial-gradient(50rem_40rem_at_100%_100%,var(--color-matchy-sky-100),transparent_70%)] lg:py-12">
      <Container className="max-lg:w-full!">
        <div className="grid grid-cols-1 bg-background lg:min-h-[43rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:rounded-[2rem] lg:p-3 lg:shadow-[0_40px_90px_-30px_rgb(0_37_61/0.35)] lg:ring-1 lg:ring-primary-900/5">
          <aside className="relative isolate hidden flex-col overflow-hidden rounded-[1.4rem] bg-primary-900 p-10 text-white lg:flex xl:p-12">
            <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(34rem_26rem_at_100%_100%,var(--color-primary-600),transparent_70%),radial-gradient(26rem_20rem_at_0%_0%,var(--color-primary-700),transparent_75%)]" />
            <Rings className="-right-44 -bottom-10 -z-10 w-[40rem] text-white/[0.04]" />
            <p className="font-heading text-4xl leading-[1.1] font-bold tracking-tight text-balance xl:text-[2.75rem]">{tr(title)}</p>
            <p className="mt-4 max-w-sm text-lg leading-relaxed text-pretty text-primary-100">{tr(lead)}</p>
            <div className="mt-auto pt-12 pb-10">
              <Suspense fallback={<div className="mx-auto aspect-[4/5] w-full max-w-64 rounded-3xl bg-white/5 xl:max-w-72" />}>
                <AuthShowcase role={role} />
              </Suspense>
            </div>
          </aside>
          <div className="flex flex-col px-4 py-8 sm:px-10 sm:py-14 lg:justify-center">
            <div className="mx-auto w-full max-w-md">{children}</div>
          </div>
        </div>
      </Container>
    </main>
  );
}
