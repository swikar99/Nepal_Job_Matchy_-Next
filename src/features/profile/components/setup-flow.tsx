"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { ArrowLeftIcon, CheckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Stepper } from "@/components/ui/stepper";
import { SubmitButton } from "@/features/auth/components/submit-button";
import { cn } from "@/lib/utils";
import type { Errors, SaveResult } from "../types";
import { useT } from "#i18n";

export type SetupStep = {
  label: string;
  title: string;
  lead: string;
  body: (errors: Errors, saveNow: (save: () => Promise<SaveResult>) => void) => React.ReactNode;
  /** True when there's nothing new to save on this step. */
  empty: boolean;
  check?: () => Errors;
  save: () => Promise<SaveResult>;
  /** Runs after a successful save. */
  saved: () => void;
};

export function SetupFlow({ steps, strength, loginHref, done, startAt = 0, heading: Heading = "h1" }: {
  heading?: "h1" | "h2";
  startAt?: number;
  steps: SetupStep[];
  strength: number;
  loginHref: string;
  done: { title: string; lead: string; href: string; action: string };
}) {
  const tr = useT();
  const [index, setIndex] = useState(startAt);
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState<{ message?: string; expired?: boolean }>({});
  const [pending, startTransition] = useTransition();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const step = steps.at(index);
  const finished = index >= steps.length;

  useEffect(() => {
    if (!moved.current) return;
    headingRef.current?.focus();
    window.scrollTo({ top: 0 });
  }, [index]);

  function goTo(next: number) {
    moved.current = true;
    setErrors({});
    setFailure({});
    setIndex(next);
  }

  const focusFirstError = () =>
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`#${FORM_ID} [aria-invalid=true]`)?.focus());

  function run(save: () => Promise<SaveResult>, after: () => void) {
    if (pending) return;
    setErrors({});
    setFailure({});
    startTransition(async () => {
      let result: SaveResult;
      try {
        result = await save();
      } catch {
        result = { ok: false, message: tr("Something went wrong. Check your connection and try again.") };
      }
      if (result.ok) return after();
      setErrors(result.errors ?? {});
      // A field that isn't on screen still needs its message shown.
      const hidden = Object.entries(result.errors ?? {}).find(([key]) => !document.querySelector(`#${FORM_ID} [id="${key}"]`))?.[1];
      setFailure({ message: result.message ?? hidden, expired: result.expired });
      focusFirstError();
    });
  }

  function submit() {
    if (!step) return;
    if (step.empty) return goTo(index + 1);
    const found = step.check?.() ?? {};
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return focusFirstError();
    }
    run(step.save, () => {
      step.saved();
      goTo(index + 1);
    });
  }

  if (finished || !step) {
    return (
      <div className="flex flex-col items-start animate-in fade-in slide-in-from-bottom-4 duration-500 motion-reduce:animate-none">
        <span className="flex size-16 items-center justify-center rounded-full bg-accent text-accent-foreground ring-8 ring-accent/20">
          <CheckIcon aria-hidden className="size-8" />
        </span>
        <Heading ref={headingRef} tabIndex={-1} className="mt-6 font-heading text-3xl font-bold tracking-tight outline-none sm:text-4xl">{tr(done.title)}</Heading>
        <p className="mt-2 text-lg text-muted-foreground">{tr(done.lead)}</p>
        <div className="mt-6 w-full"><Strength value={strength} /></div>
        <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button asChild size="xl" className="h-13 rounded-xl px-7 font-semibold shadow-lg shadow-primary/25"><Link href={done.href}>{tr(done.action)}</Link></Button>
          {strength < 100 && (
            <Button type="button" variant="outline" size="xl" className="h-13 rounded-xl px-6" onClick={() => goTo(0)}>{tr("Add more")}</Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <Strength value={strength} />
      <Stepper steps={steps.map((s) => s.label)} current={index} className="mt-8" />
      <div key={`title-${index}`} className={cn("mt-9", index > 0 && ENTER)}>
        {index > 0 && (
          <button type="button" disabled={pending} onClick={() => goTo(index - 1)}
            className="mb-3 inline-flex min-h-11 items-center gap-1.5 rounded text-sm font-medium text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50">
            <ArrowLeftIcon aria-hidden className="size-4" />{" "}{tr("Back")}
          </button>
        )}
        <Heading ref={headingRef} tabIndex={-1} className="font-heading text-3xl font-bold tracking-tight outline-none sm:text-4xl">
          <span className="sr-only">{tr("Step {0} of {1}:", index + 1, steps.length)}{" "}</span>
          {tr(step.title)}
        </Heading>
        <p className="mt-2 text-muted-foreground">{tr(step.lead)}</p>
      </div>
      <form
        key={`form-${index}`}
        id={FORM_ID}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className={cn("mt-7 flex flex-col gap-5", index > 0 && ENTER)}
      >
        {step.body(errors, (save) => run(save, step.saved))}
        {(failure.message || failure.expired) && (
          <p role="alert" className="rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {failure.expired ? (
              <>{tr("Your session has ended.")}{" "}<Link href={loginHref} className="font-semibold underline">{tr("Log in again")}</Link>{" "}{tr("to continue.")}</>
            ) : failure.message}
          </p>
        )}
        <SubmitButton pending={pending} label={step.empty ? tr("Continue") : tr("Save and continue")} pendingLabel={tr("Saving…")} />
        {!step.empty && (
          <button type="button" disabled={pending} onClick={() => goTo(index + 1)}
            className="min-h-11 self-center rounded px-3 text-sm font-medium text-muted-foreground outline-none hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50">
            {tr("Skip for now")}
          </button>
        )}
      </form>
    </div>
  );
}

const FORM_ID = "setup-form";
const ENTER = "animate-in fade-in slide-in-from-right-6 duration-300 motion-reduce:animate-none";

function Strength({ value }: { value: number }) {
  const tr = useT();
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <span id="strength-label" className="font-medium">{tr("Profile strength")}</span>
        <span className="font-heading text-lg font-bold text-primary tabular-nums">{value}%</span>
      </div>
      <div role="progressbar" aria-labelledby="strength-label" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className="mt-2 h-2.5 overflow-hidden rounded-full bg-primary-100">
        <div className="h-full rounded-full bg-accent transition-[width] duration-700 ease-out motion-reduce:transition-none" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}
