"use client";

import { useOptimistic, useTransition } from "react";
import { BookmarkIcon } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { toggleSaved } from "../actions";
import { useT } from "#i18n";

export function SaveButton({ slug, title, saved, label }: { slug: string; title: string; saved: boolean; label?: boolean }) {
  const tr = useT();
  const [shown, setShown] = useOptimistic(saved);
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      aria-pressed={shown}
      aria-label={label ? undefined : shown ? tr("Remove {0} from saved jobs", title) : tr("Save {0}", title)}
      disabled={pending}
      onClick={() => start(async () => {
        setShown(!shown);
        const result = await toggleSaved(slug).catch(() => ({ ok: false as const, message: undefined, expired: false }));
        if (!result.ok) toast.error(result.expired ? tr("Your session has ended. Log in again.") : (result.message ?? tr("That didn't save. Try again.")));
      })}
      className={cn(
        "flex items-center justify-center gap-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        label ? "h-12 w-full rounded-xl border font-semibold hover:bg-primary-50" : "size-10 rounded-full bg-white text-primary shadow-md hover:bg-primary-50",
      )}
    >
      <BookmarkIcon aria-hidden className={cn("size-5", shown && "fill-current")} />
      {label && (shown ? tr("Saved") : tr("Save job"))}
    </button>
  );
}
