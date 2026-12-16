"use client";

import Form from "next/form";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { SearchIcon, SlidersHorizontalIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { JobFilters } from "../filter";
import { useT } from "#i18n";

export type Choice = { value: string; label: string; count: number };
export type FilterGroup = { name: "place" | "days" | "type" | "style" | "industry"; title: string; multiple: boolean; choices: Choice[] };
type Props = { base: string; filters: JobFilters; groups: FilterGroup[]; active: number; total: number };

const SHORT = 6;

function Group({ group, filters, prefix }: { group: FilterGroup; filters: JobFilters; prefix: string }) {
  const tr = useT();
  const [open, setOpen] = useState(false);
  const chosen: string[] = group.multiple ? filters[group.name as "type"] : [String(filters[group.name as "place"] || "")];
  // Keep chosen options visible even when the list is shortened.
  const shown = open ? group.choices : group.choices.filter((c, i) => i < SHORT || chosen.includes(c.value));
  if (group.choices.length === 0) return null;

  return (
    <fieldset className="border-t py-5 first:border-t-0 first:pt-0">
      <legend className="float-left mb-3 w-full font-heading text-base font-semibold">{tr(group.title)}</legend>
      <ul className="clear-both space-y-1">
        {!group.multiple && <Option prefix={prefix} group={group} choice={{ value: "", label: tr("Any"), count: -1 }} on={chosen[0] === "" || chosen[0] === "0"} />}
        {shown.map((choice) => <Option key={choice.value} prefix={prefix} group={group} choice={choice} on={chosen.includes(choice.value)} />)}
      </ul>
      {group.choices.length > SHORT && (
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="mt-2 rounded text-sm font-medium max-lg:min-h-11 text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50">
          {open ? tr("Show fewer") : tr("Show all {0}", group.choices.length)}
        </button>
      )}
    </fieldset>
  );
}

function Option({ group, choice, on, prefix }: { group: FilterGroup; choice: Choice; on: boolean; prefix: string }) {
  const tr = useT();
  const id = `${prefix}-${group.name}-${choice.value || "any"}`.replace(/[^\w-]/g, "_");
  return (
    <li>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-2.5 max-lg:min-h-11 text-[0.95rem] lg:py-1.5 transition-colors hover:bg-primary-50">
        <input id={id} type={group.multiple ? "checkbox" : "radio"} name={group.name} value={choice.value} defaultChecked={on} className={cn("mt-0.5 grid size-5 shrink-0 cursor-pointer appearance-none place-content-center border-[1.5px] border-primary-900/25 bg-white outline-none transition-colors checked:border-primary checked:bg-primary focus-visible:ring-3 focus-visible:ring-ring/50 before:scale-0 before:bg-white before:transition-transform checked:before:scale-100", group.multiple ? "rounded-md before:h-2.5 before:w-2.5 before:[clip-path:polygon(14%_44%,0_65%,50%_100%,100%_16%,80%_0,43%_62%)]" : "rounded-full before:size-2 before:rounded-full")} />
        <span className={cn("min-w-0 flex-1 leading-snug", on && "font-semibold text-primary")}>{tr(choice.label)}</span>
        {choice.count >= 0 && <span className={cn("min-w-7 rounded-full px-2 text-center text-sm leading-6 tabular-nums", on ? "bg-primary text-white" : choice.count === 0 ? "text-muted-foreground" : "bg-primary-50 text-primary")}>{choice.count}</span>}
      </label>
    </li>
  );
}

function Fields({ base, filters, groups, active, prefix }: Props & { prefix: string }) {
  const tr = useT();
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <Form
      // Start again from the address whenever it changes.
      key={JSON.stringify(filters)}
      action={base}
      role="search"
      aria-label={tr("Filter jobs")}
      scroll={false}
      onChange={(event) => {
        const target: EventTarget = event.target;
        if (target instanceof HTMLInputElement && target.type !== "search") event.currentTarget.requestSubmit();
      }}
      onSubmit={(event) => {
        // Keep empty choices out of the address. Without scripts the form still works.
        event.preventDefault();
        const params = new URLSearchParams();
        for (const [key, value] of new FormData(event.currentTarget)) if (typeof value === "string" && value.trim()) params.append(key, value.trim());
        const query = params.toString();
        start(() => router.push(query ? `${base}?${query}` : base, { scroll: false }));
      }}
      aria-busy={pending}
    >
      <div className="relative mb-6">
        <label htmlFor={`${prefix}-q`} className="sr-only">{tr("Keyword")}</label>
        <SearchIcon aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          id={`${prefix}-q`}
          name="q"
          type="search"
          defaultValue={filters.q}
          placeholder={tr("Job, company or skill")}
          className="h-12 w-full rounded-xl border border-input bg-background pr-3 pl-10 shadow-xs outline-none text-base hover:border-primary-300 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </div>
      {groups.map((group) => <Group key={group.name} group={group} filters={filters} prefix={prefix} />)}
      <div className="flex gap-2 border-t pt-5">
        <Button type="submit" className="h-11 flex-1 rounded-xl">{tr("Apply")}</Button>
        {active > 0 && <Button asChild variant="outline" className="h-11 rounded-xl px-4"><Link href={base} scroll={false}>{tr("Clear all")}</Link></Button>}
      </div>
    </Form>
  );
}

export function FilterSidebar(props: Props) {
  const tr = useT();
  return (
    <aside aria-label={tr("Filters")} className="hidden lg:sticky lg:top-24 lg:block lg:max-h-[calc(100dvh-7rem)] lg:self-start lg:overflow-y-auto lg:rounded-3xl lg:border lg:bg-card lg:p-6 lg:shadow-soft lg:[scrollbar-width:thin]">
      <h2 className="mb-4 flex items-center justify-between font-heading text-xl font-bold">
        {tr("Filters")}
        {props.active > 0 && <span className="rounded-full bg-accent px-2.5 py-0.5 text-sm text-accent-foreground">{props.active}</span>}
      </h2>
      <Fields {...props} prefix="side" />
    </aside>
  );
}

export function FilterPanel(props: Props) {
  const tr = useT();
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" className="h-11 rounded-xl px-4 lg:hidden">
          <SlidersHorizontalIcon aria-hidden />{" "}{tr("Filters{0}", props.active > 0 && ` (${props.active})`)}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[88%]! overflow-y-auto sm:max-w-sm">
        <SheetHeader>
          <SheetTitle className="text-xl font-bold">{tr("Filters")}</SheetTitle>
          <SheetDescription>{tr("{0} {1} found", props.total, props.total === 1 ? "job" : "jobs")}</SheetDescription>
        </SheetHeader>
        <div className="px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <Fields {...props} prefix="panel" />
          <Button type="button" variant="accent" onClick={() => setOpen(false)} className="mt-3 h-11 w-full rounded-xl">{tr("Show {0} {1}", props.total, props.total === 1 ? "job" : "jobs")}</Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
