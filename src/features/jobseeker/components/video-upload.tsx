"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { UploadIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { control } from "@/features/profile/components/fields";
import { useT } from "#i18n";

const MAX_SECONDS = 60;
const MAX_BYTES = 100 * 1024 * 1024;

const duration = (file: File) =>
  new Promise<number>((done, fail) => {
    const video = document.createElement("video");
    const url = URL.createObjectURL(file);
    video.preload = "metadata";
    video.onloadedmetadata = () => { URL.revokeObjectURL(url); done(video.duration); };
    video.onerror = () => { URL.revokeObjectURL(url); fail(new Error("unreadable")); };
    video.src = url;
  });

type Reply = { ok: boolean; message?: string; id?: number | null };

/** Uploads a one-minute video resume, with progress. */
export function VideoUpload({ onDone }: { onDone?: (id: number | null) => void }) {
  const tr = useT();
  const router = useRouter();
  const id = useId();
  const [title, setTitle] = useState("My introduction");
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState<string>();
  const [progress, setProgress] = useState<number | null>(null);

  async function choose(chosen?: File) {
    setMessage(undefined);
    setFile(null);
    if (!chosen) return;
    if (!chosen.type.startsWith("video/")) return setMessage(tr("Choose a video file."));
    if (chosen.size > MAX_BYTES) return setMessage(tr("Choose a video under 100 MB."));
    try {
      if ((await duration(chosen)) > MAX_SECONDS + 1) return setMessage(tr("Choose a video of one minute or less."));
    } catch {
      // Some formats can't be read here; the API will check them.
    }
    setFile(chosen);
  }

  function upload() {
    if (!file) return setMessage(tr("Choose a video first."));
    if (!title.trim()) return setMessage(tr("Give your video a title."));
    setMessage(undefined);
    setProgress(0);
    const body = new FormData();
    body.set("title", title.trim().slice(0, 100));
    body.set("video_file", file);
    // XMLHttpRequest reports upload progress; fetch doesn't.
    const request = new XMLHttpRequest();
    request.open("POST", "/api/uploads/video");
    request.upload.onprogress = (e) => e.lengthComputable && setProgress(Math.round((e.loaded / e.total) * 100));
    request.onload = () => {
      let reply: Reply = { ok: false };
      try { reply = JSON.parse(request.responseText); } catch { /* not JSON */ }
      setProgress(null);
      if (!reply.ok) return setMessage(reply.message ?? tr("Your video wasn't uploaded. Try again."));
      setFile(null);
      onDone?.(reply.id ?? null);
      router.refresh();
    };
    request.onerror = () => { setProgress(null); setMessage(tr("Your video wasn't uploaded. Check your connection.")); };
    request.send(body);
  }

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor={`${id}-title`} className="mb-1.5 block text-sm font-medium">{tr("Video title")}</label>
        <Input id={`${id}-title`} value={title} maxLength={100} onChange={(e) => setTitle(e.target.value)} className={control} />
      </div>
      <label htmlFor={`${id}-file`} className="flex cursor-pointer items-center gap-4 rounded-2xl border border-dashed border-primary-900/25 p-4 transition-colors hover:bg-primary-50 has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary"><UploadIcon aria-hidden className="size-5" /></span>
        <span className="min-w-0"><span className="block break-words font-semibold">{file ? file.name : tr("Choose a video")}</span><span className="text-sm text-muted-foreground">{tr("Up to one minute and 100 MB")}</span></span>
        <input id={`${id}-file`} type="file" accept="video/*" className="sr-only" onChange={(e) => { void choose(e.target.files?.[0]); e.target.value = ""; }} />
      </label>
      {message && <p role="alert" className="rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">{tr(message)}</p>}
      {progress !== null && (
        <div role="progressbar" aria-label={tr("Uploading")} aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} className="h-2 overflow-hidden rounded-full bg-primary-100"><div className="h-full bg-primary transition-[width]" style={{ width: `${progress}%` }} /></div>
      )}
      <Button type="button" size="lg" onClick={upload} disabled={progress !== null || !file} className="h-11 w-full rounded-xl px-5 sm:w-auto">
        {progress === null ? tr("Upload video") : progress < 100 ? tr("Uploading {0}%", progress) : tr("Finishing…")}
      </Button>
    </div>
  );
}
