"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { MailIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { requestReset, resetPassword } from "../actions";
import type { ActionResult } from "../types";
import { PASSWORD_RULES } from "../schema";
import { FormField } from "./form-field";
import { authInput, IconInput } from "./icon-input";
import { PasswordInput } from "./password-input";
import { SubmitButton } from "./submit-button";
import { Input } from "@/components/ui/input";
import { useT } from "#i18n";

const FAILED: ActionResult = { ok: false, message: "Something went wrong. Check your connection and try again." };

export function ResetForm({ startWithCode = false }: { startWithCode?: boolean }) {
  const tr = useT();
  const [step, setStep] = useState<"email" | "code" | "done">(startWithCode ? "code" : "email");
  const [email, setEmail] = useState("");
  const [result, setResult] = useState<ActionResult | null>(null);
  const [note, setNote] = useState<string>();
  const [pending, start] = useTransition();
  const errors = result && !result.ok ? (result.errors ?? {}) : {};
  const message = result && !result.ok ? result.message : undefined;

  const send = (then: () => void) => start(async () => {
    const reply = await requestReset(email).catch(() => FAILED);
    setResult(reply);
    if (reply.ok) then();
  });

  if (step === "done") {
    return (
      <div role="status">
        <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">{tr("Password changed")}</h1>
        <p className="mt-2 text-muted-foreground">{tr("Log in with your new password.")}</p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button asChild size="xl"><Link href="/jobseeker-login">{tr("Job seeker log in")}</Link></Button>
          <Button asChild size="xl" variant="outline"><Link href="/login">{tr("Employer log in")}</Link></Button>
        </div>
      </div>
    );
  }

  const alert = message && <p role="alert" className="rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">{tr(message)}</p>;
  const emailField = (
    <FormField id="email" label={tr("Email address")} error={errors.email}>
      {(a11y) => <IconInput {...a11y} icon={MailIcon} type="email" inputMode="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />}
    </FormField>
  );

  if (step === "email") {
    return (
      <div>
        <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">{tr("Forgot your password?")}</h1>
        <p className="mt-2 text-muted-foreground">{tr("We'll email you a code to set a new one.")}</p>
        <form noValidate className="mt-7 flex flex-col gap-5" onSubmit={(e) => { e.preventDefault(); send(() => setStep("code")); }}>
          {emailField}
          {alert}
          <SubmitButton pending={pending} label={tr("Send code")} pendingLabel={tr("Sending…")} />
        </form>
        <p className="mt-7 text-sm text-muted-foreground">{tr("Remembered it?")}{" "}<Link href="/jobseeker-login" className="font-semibold text-primary hover:underline">{tr("Log in")}</Link></p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">{tr("Set a new password")}</h1>
      <p className="mt-2 text-muted-foreground">{startWithCode ? tr("Enter the code from your email.") : tr("If {0} has an account, a 6-digit code is on its way.", email)}</p>
      <form
        noValidate
        className="mt-7 flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          const read = (key: string) => String(form.get(key) ?? "");
          setNote(undefined);
          start(async () => {
            const reply = await resetPassword({ email, code: read("code").trim(), password: read("password"), confirm: read("confirm") }).catch(() => FAILED);
            setResult(reply);
            if (reply.ok) setStep("done");
          });
        }}
      >
        {startWithCode && emailField}
        <FormField id="code" label={tr("6-digit code")} error={errors.code}>
          {(a11y) => <Input {...a11y} name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} className={`${authInput} pl-4 text-center font-heading text-2xl tracking-[0.4em] md:text-2xl`} />}
        </FormField>
        <FormField id="password" label={tr("New password")} error={errors.password} hint={tr("Use {0}.", PASSWORD_RULES.map(({ label }) => tr(label).toLowerCase()).join(", "))}>
          {(a11y) => <PasswordInput {...a11y} name="password" autoComplete="new-password" />}
        </FormField>
        <FormField id="confirm" label={tr("Confirm new password")} error={errors.confirm}>
          {(a11y) => <PasswordInput {...a11y} name="confirm" autoComplete="new-password" />}
        </FormField>
        {alert}
        {note && <p role="status" className="rounded-lg bg-emerald-100 px-4 py-3 text-sm text-emerald-900">{tr(note)}</p>}
        <SubmitButton pending={pending} label={tr("Change password")} pendingLabel={tr("Saving…")} />
      </form>
      <button type="button" disabled={pending} onClick={() => send(() => setNote(tr("We've sent another code.")))} className="mt-3 min-h-11 rounded text-sm font-semibold text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50">{tr("Send another code")}</button>
    </div>
  );
}
