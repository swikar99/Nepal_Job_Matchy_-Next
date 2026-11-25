"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { setNewPassword } from "../actions";
import { PASSWORD_RULES } from "../schema";
import { FormField } from "./form-field";
import { PasswordInput } from "./password-input";
import { SubmitButton } from "./submit-button";
import { useT } from "#i18n";

type Reply = Awaited<ReturnType<typeof setNewPassword>>;

export function SetPasswordForm({ home }: { home: string }) {
  const tr = useT();
  const [reply, setReply] = useState<Reply | null>(null);
  const [pending, start] = useTransition();
  const errors = reply && !reply.ok ? (reply.errors ?? {}) : {};
  const message = reply && !reply.ok ? (reply.expired ? tr("Your session has ended. Log in again.") : reply.message) : undefined;

  if (reply?.ok) {
    return (
      <div role="status">
        <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">{tr("Password saved")}</h1>
        <p className="mt-2 text-muted-foreground">{tr("You can log in with your email and this password from now on.")}</p>
        <Button asChild size="xl" className="mt-7"><Link href={home}>{tr("Go to your dashboard")}</Link></Button>
      </div>
    );
  }
  return (
    <div>
      <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">{tr("Set a password")}</h1>
      <p className="mt-2 text-muted-foreground">{tr("So you can also log in with your email.")}</p>
      <form noValidate className="mt-7 flex flex-col gap-5" onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        start(async () => setReply(await setNewPassword({ password: String(form.get("password") ?? ""), confirm: String(form.get("confirm") ?? "") }).catch((): Reply => ({ ok: false, message: tr("Something went wrong. Try again.") }))));
      }}>
        <FormField id="password" label={tr("Password")} error={errors.password} hint={tr("Use {0}.", PASSWORD_RULES.map(({ label }) => tr(label).toLowerCase()).join(", "))}>
          {(a11y) => <PasswordInput {...a11y} name="password" autoComplete="new-password" />}
        </FormField>
        <FormField id="confirm" label={tr("Confirm password")} error={errors.confirm}>
          {(a11y) => <PasswordInput {...a11y} name="confirm" autoComplete="new-password" />}
        </FormField>
        {message && <p role="alert" className="rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">{tr(message)}</p>}
        <SubmitButton pending={pending} label={tr("Save password")} pendingLabel={tr("Saving…")} />
      </form>
    </div>
  );
}
