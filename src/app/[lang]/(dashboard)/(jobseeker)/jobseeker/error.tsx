"use client";

import { Button } from "@/components/ui/button";
import { useT } from "#i18n";

export default function DashboardError({ reset }: { error: Error; reset: () => void }) {
  const tr = useT();
  return (
    <div role="alert" className="rounded-3xl border bg-card p-10 text-center">
      <h1 className="font-heading text-2xl font-bold">{tr("This page didn't load")}</h1>
      <p className="mt-2 text-muted-foreground">{tr("Something went wrong on our side.")}</p>
      <Button size="xl" className="mt-6" onClick={reset}>{tr("Try again")}</Button>
    </div>
  );
}
