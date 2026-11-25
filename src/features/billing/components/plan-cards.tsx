"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckList } from "@/components/marketing/sections";
import { cn } from "@/lib/utils";
import type { Plan } from "../types";
import { useT } from "#i18n";

function PlanCard({ plan, base }: { plan: Plan; base?: string }) {
  const tr = useT();
  const [tierId, setTierId] = useState(plan.tiers[0].id);
  const tier = plan.tiers.find((t) => t.id === tierId) ?? plan.tiers[0];
  const recommended = plan.code === "premium";
  const jobs = tr("{0} job {1}, live for {2} days", tier.maxJobs, tier.maxJobs === 1 ? "post" : "posts", tier.days);

  return (
    <li className={cn("flex flex-col rounded-3xl border bg-card p-6 shadow-soft sm:p-7 lg:p-9", recommended && "bg-stage border-transparent text-white shadow-float")}>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <h3 className="font-heading text-2xl font-bold">{plan.name}</h3>
        {recommended && <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">{tr("Most features")}</span>}
      </div>
      <p className={cn("mt-2 min-h-12", recommended ? "text-primary-100" : "text-muted-foreground")}>{tr(plan.description)}</p>
      <p className="mt-7 font-heading text-4xl font-bold tracking-tight tabular-nums sm:text-5xl">
        {tier.price === 0 ? tr("Free") : tr("NPR {0}", tier.price.toLocaleString("en-IN"))}
      </p>
      <p className={cn("mt-1 text-sm", recommended ? "text-primary-100" : "text-muted-foreground")}>{jobs}</p>
      {plan.tiers.length > 1 && (
        <div role="group" aria-label={tr("{0} duration", plan.name)} className="mt-5 flex flex-wrap gap-2">
          {plan.tiers.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={t.id === tier.id}
              onClick={() => setTierId(t.id)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-sm max-md:min-h-11 font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                recommended ? "border-white/30 aria-pressed:bg-white aria-pressed:text-primary" : "aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-white",
              )}
            >
              {tr("{0} days", t.days)}
            </button>
          ))}
        </div>
      )}
      <Button asChild size="xl" variant={recommended ? "accent" : "default"} className="mt-7 sm:h-13">
        <Link href={base ? `${base}?plan=${plan.id}&tier=${tier.id}` : "/login"}>{tr("Choose {0}", plan.name)}</Link>
      </Button>
      {plan.features.length > 0 && (
        <CheckList items={plan.features} className={cn("mt-8 border-t pt-8", recommended && "border-white/15 [&_li>span:first-child]:bg-white/15 [&_li>span:first-child]:text-accent")} />
      )}
    </li>
  );
}

export function PlanCards({ plans, base }: { plans: Plan[]; base?: string }) {
  return (
    <ul className={cn("grid grid-cols-1 items-start gap-6 md:grid-cols-2", plans.length >= 3 && (base ? "xl:grid-cols-3" : "lg:grid-cols-3"))}>
      {plans.map((plan) => <PlanCard key={plan.id} plan={plan} base={base} />)}
    </ul>
  );
}
