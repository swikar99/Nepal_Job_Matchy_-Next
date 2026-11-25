import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Container } from "@/components/layout/container";
import { Loading, Unavailable } from "@/features/jobseeker/components/ui";
import { requireSession } from "@/features/session/server";
import { SessionHolder } from "@/features/session/session-holder";
import { HOME, type Role } from "@/lib/auth/tokens";
import { Skeleton } from "@/components/ui/skeleton";
import { BottomNav, SideNav } from "./shell-nav";
import { useT } from "#i18n";
import { getT } from "@/i18n/server";

/** Nothing private renders until the API confirms the session. */
async function Gate({ role, children }: { role: Role; children: React.ReactNode }) {
  const tr = await getT();
  const session = await requireSession(role);
  return session ? <SessionHolder session={session}>{children}</SessionHolder> : <Unavailable what={tr("Your account details")} />;
}

/** The same frame for job seekers and employers. */
export function DashboardShell({ role, user, children }: { role: Role; user: React.ReactNode; children: React.ReactNode }) {
  const tr = useT();
  return (
    <div className="flex flex-1 flex-col bg-[#eef5fa]">
      <a href="#main" className="sr-only z-50 rounded bg-white px-4 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2">{tr("Skip to content")}</a>
      <header className="sticky top-0 z-40 border-b border-primary-900/5 bg-background/90 backdrop-blur-md">
        <Container className="flex h-18 items-center justify-between gap-4">
          <Link href={HOME[role]} aria-label={tr("JOB MATCHY Nepal dashboard")} className="shrink-0">
            <Image src="/images/logo.webp" alt="" width={473} height={173} preload className="h-10 w-auto" />
          </Link>
          <Suspense fallback={<Skeleton className="h-11 w-40 rounded-full" />}>{user}</Suspense>
        </Container>
      </header>
      <Container className="flex-1 gap-8 py-8 pb-28 lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:py-10">
        <div className="hidden lg:sticky lg:top-24 lg:block lg:max-h-[calc(100dvh-7rem)] lg:self-start lg:overflow-y-auto lg:rounded-[2rem] lg:[scrollbar-width:none]">
          <Suspense fallback={<SideNav role={role} current={false} />}><SideNav role={role} /></Suspense>
        </div>
        <main id="main" className="min-w-0">
          <Suspense fallback={<Loading />}><Gate role={role}>{children}</Gate></Suspense>
        </main>
      </Container>
      <Suspense><BottomNav role={role} /></Suspense>
    </div>
  );
}
