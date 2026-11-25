"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { makeVideoPrimary } from "@/features/profile/actions";
import type { Video } from "../types";
import { RemoveButton } from "./entry-list";
import { useT } from "#i18n";

export function VideoList({ videos }: { videos: Video[] }) {
  const tr = useT();
  const [pending, start] = useTransition();
  return (
    <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      {videos.map((v) => (
        <li key={v.id} className="min-w-0 overflow-hidden rounded-2xl border">
          {v.url && <video src={v.url} controls preload="metadata" aria-label={v.title} className="aspect-video w-full bg-primary-900" />}
          <div className="flex flex-wrap items-center gap-3 p-4">
            <span className="min-w-0 flex-1 basis-32"><span className="block truncate font-semibold">{v.title}</span>{v.seconds ? <span className="text-sm text-muted-foreground">{tr("{0} seconds", v.seconds)}</span> : null}</span>
            {v.primary ? <span className="rounded-full bg-accent px-3 py-1 text-sm font-semibold text-accent-foreground">{tr("Main")}</span> : (
              <Button variant="outline" size="lg" disabled={pending} className="rounded-xl" onClick={() => start(async () => {
                const result = await makeVideoPrimary(v.id).catch(() => ({ ok: false }));
                if (!result.ok) toast.error(tr("That didn't save. Try again."));
              })}>{tr("Make main")}</Button>
            )}
            <RemoveButton kind="video" id={v.id} label={v.title} />
          </div>
        </li>
      ))}
    </ul>
  );
}
