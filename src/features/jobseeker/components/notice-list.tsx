"use client";

import Link from "next/link";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/features/jobs/format";
import { cn } from "@/lib/utils";
import { readAllNotices, readNotice } from "../actions";
import type { Notice } from "../types";
import { useT } from "#i18n";

export function NoticeList({ notices }: { notices: Notice[] }) {
  const tr = useT();
  const [pending, start] = useTransition();
  const unread = notices.filter((n) => !n.read).length;
  const run = (action: () => Promise<{ ok: boolean }>) => start(async () => {
    const result = await action().catch(() => ({ ok: false }));
    if (!result.ok) toast.error(tr("That didn't save. Try again."));
  });
  const body = (n: Notice) => (
    <>
      <span aria-hidden className={cn("mt-2 size-2.5 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-accent")} />
      <span className="min-w-0 flex-1">
        <span className={cn("block", !n.read && "font-semibold")}>{!n.read && <span className="sr-only">{tr("Unread:")}{" "}</span>}{n.title}</span>
        {n.message && <span className="block text-muted-foreground">{n.message}</span>}
        {n.at && <span className="mt-1 block text-sm text-muted-foreground">{tr(formatDate(n.at))}</span>}
      </span>
    </>
  );
  const row = "flex min-w-0 flex-1 gap-3 sm:gap-4 rounded-xl p-3 text-left outline-none hover:bg-primary-50 focus-visible:ring-3 focus-visible:ring-ring/50";

  return (
    <div>
      {unread > 0 && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <p className="text-muted-foreground">{tr("{0} unread", unread)}</p>
          <Button variant="outline" size="lg" disabled={pending} onClick={() => run(readAllNotices)} className="h-11 rounded-xl px-4">{tr("Mark all as read")}</Button>
        </div>
      )}
      <ul className="divide-y rounded-3xl border bg-card p-2 shadow-soft sm:p-4">
        {notices.map((n) => (
          <li key={n.key} className="flex py-1">
            {n.href ? (
              <Link href={n.href} className={row} onClick={() => { if (!n.read && n.id) run(() => readNotice(n.id)); }}>{body(n)}</Link>
            ) : n.read || !n.id ? (
              // Without an id the API can only mark everything as read.
              <div className={row}>{body(n)}</div>
            ) : (
              <button type="button" className={row} onClick={() => run(() => readNotice(n.id))}>{body(n)}</button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
