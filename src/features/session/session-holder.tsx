"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { LOGIN } from "@/lib/auth/tokens";
import { announceSignOut, onSignOut } from "./channel";
import type { Session } from "./types";

const CHECK_EVERY = 5 * 60_000;
const SessionContext = createContext<Session | null>(null);

/** The signed-in job seeker or employer, inside a dashboard. */
export function useSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error("useSession needs a SessionHolder above it");
  return session;
}

/**
 * Holds the session for a dashboard. Checks it on return to the tab and every
 * few minutes (which also renews it), and leaves when any tab signs out.
 */
export function SessionHolder({ session: initial, children }: { session: Session; children: React.ReactNode }) {
  const [session, setSession] = useState(initial);
  const { role } = initial;

  useEffect(() => {
    let stopped = false;
    const leave = () => {
      if (stopped) return;
      stopped = true;
      // A full load drops every cached private page from memory.
      const next = encodeURIComponent(window.location.pathname + window.location.search);
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- see above
      window.location.assign(`${LOGIN[role]}?next=${next}`);
    };
    const check = async () => {
      if (document.hidden || stopped) return;
      try {
        const res = await fetch("/api/private/session", { cache: "no-store" });
        if (res.status === 401) {
          leave();
          return announceSignOut();
        }
        if (!res.ok || stopped) return;
        const fresh: Session = await res.json();
        // Someone signed in as the other role in another tab.
        if (fresh.role !== role) return leave();
        setSession(fresh);
      } catch {
        // Offline: keep going and try again later.
      }
    };
    const timer = setInterval(check, CHECK_EVERY);
    document.addEventListener("visibilitychange", check);
    const stopListening = onSignOut(() => {
      if (stopped) return;
      stopped = true;
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- drops cached private pages
      window.location.assign("/");
    });
    return () => {
      stopped = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      stopListening();
    };
  }, [role]);

  return <SessionContext value={session}>{children}</SessionContext>;
}
