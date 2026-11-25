"use client";

import { useState, useTransition } from "react";
import { CheckCircle2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { applyToJob } from "../actions";
import type { Video } from "../types";
import { VideoUpload } from "./video-upload";
import { useT } from "#i18n";

export function ApplyPanel({ slug, title, applied, videos, max }: { slug: string; title: string; applied: boolean; videos: Video[]; max: number }) {
  const tr = useT();
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<number | null>((videos.find((v) => v.primary) ?? videos[0])?.id ?? null);
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState<string>();
  const [pending, start] = useTransition();

  if (applied || sent) {
    return <p role="status" className="flex items-center justify-center gap-2 rounded-xl bg-emerald-100 px-4 py-3.5 font-semibold text-emerald-900"><CheckCircle2Icon aria-hidden className="size-5" />{" "}{tr("You've applied")}</p>;
  }

  const apply = () => {
    if (!picked) return setMessage(tr("Choose or upload a video first."));
    setMessage(undefined);
    start(async () => {
      const result = await applyToJob(slug, picked).catch(() => ({ ok: false as const, message: undefined, errors: undefined, expired: false }));
      if (result.ok) { setSent(true); setOpen(false); return; }
      setMessage(result.expired ? tr("Your session has ended. Log in again.") : (result.message ?? Object.values(result.errors ?? {})[0] ?? tr("Your application wasn't sent. Try again.")));
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="xl" variant="accent" className="h-13 w-full rounded-xl font-semibold">{tr("Apply now")}</Button></DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="pr-10 text-xl leading-tight font-bold break-words sm:text-2xl">{tr("Apply for {0}", title)}</DialogTitle>
          <DialogDescription className="text-base">{tr("Employers see your profile and a short video. Choose one to send.")}</DialogDescription>
        </DialogHeader>
        {videos.length > 0 && (
          <fieldset className="space-y-2">
            <legend className="sr-only">{tr("Your videos")}</legend>
            {videos.map((video) => (
              <label key={video.id} className={cn("flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border p-4 has-focus-visible:ring-3 has-focus-visible:ring-ring/50", picked === video.id && "border-primary bg-primary-50")}>
                <input type="radio" name="video" checked={picked === video.id} onChange={() => setPicked(video.id)} className="size-5 shrink-0 accent-primary" />
                <span className="min-w-0 flex-1 basis-40 font-semibold break-words">{video.title}</span>
                {video.primary && <span className="ml-auto shrink-0 text-sm text-muted-foreground">{tr("Main video")}</span>}
              </label>
            ))}
          </fieldset>
        )}
        {videos.length < max && (
          <details open={videos.length === 0} className="rounded-2xl border p-4">
            <summary className="-m-2 flex min-h-11 cursor-pointer items-center p-2 font-semibold">{tr("Upload a new video")}</summary>
            <div className="mt-4"><VideoUpload onDone={(id) => id && setPicked(id)} /></div>
          </details>
        )}
        {message && <p role="alert" className="rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">{tr(message)}</p>}
        <Button size="xl" onClick={apply} disabled={pending || !picked} className="h-13 w-full rounded-xl font-semibold">{pending ? tr("Sending…") : tr("Send application")}</Button>
      </DialogContent>
    </Dialog>
  );
}
