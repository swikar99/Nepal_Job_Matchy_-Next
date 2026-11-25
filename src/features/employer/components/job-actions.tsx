"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { closeJob, deleteJob } from "../actions";
import { useT } from "#i18n";

export function JobActions({ slug, title, canClose }: { slug: string; title: string; canClose: boolean }) {
  const tr = useT();
  const [pending, start] = useTransition();
  const run = (question: string, action: typeof closeJob) => {
    if (!window.confirm(question)) return;
    start(async () => {
      const result = await action(slug);
      if (result && !result.ok) toast.error(result.expired ? tr("Your session has ended. Log in again.") : (result.message ?? tr("That didn't work. Try again.")));
    });
  };
  return (
    <>
      {canClose && <Button size="xl" variant="outline" disabled={pending} onClick={() => run(tr("Close {0}? People won't be able to apply any more.", title), closeJob)}>{tr("Close job")}</Button>}
      <Button size="xl" variant="destructive" disabled={pending} onClick={() => run(tr("Delete {0}? This can't be undone.", title), deleteJob)}>{tr("Delete")}</Button>
    </>
  );
}
