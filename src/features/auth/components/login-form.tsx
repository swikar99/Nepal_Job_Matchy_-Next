"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { MailIcon } from "lucide-react";
import { logIn } from "../actions";
import type { LoginState, Role } from "../types";
import { FormField } from "./form-field";
import { GoogleButton } from "./google-button";
import { IconInput } from "./icon-input";
import { PasswordInput } from "./password-input";
import { RoleSwitch } from "./role-switch";
import { SubmitButton } from "./submit-button";
import { useT } from "#i18n";

const COPY = {
  jobseeker: { lead: "Pick up where you left off.", register: "/jobseeker-register" },
  employer: { lead: "Manage your jobs and candidates.", register: "/employer-register" },
} as const;

const initial: LoginState = {};

export function LoginForm({ role }: { role: Role }) {
  const tr = useT();
  const copy = COPY[role];
  const [state, action, pending] = useActionState(logIn.bind(null, role), initial);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    form.current?.querySelector<HTMLElement>("input[aria-invalid=true]")?.focus();
  }, [state]);

  return (
    <div>
      <RoleSwitch role={role} page="login" />
      <h1 className="mt-10 font-heading text-3xl font-bold tracking-tight sm:text-4xl">{tr("Welcome back")}</h1>
      <p className="mt-2 text-muted-foreground">{tr(copy.lead)}</p>

      <form
        ref={form}
        action={(data) => {
          data.set("next", new URLSearchParams(window.location.search).get("next") ?? "");
          action(data);
        }}
        noValidate
        className="mt-7 flex flex-col gap-5"
      >
        <FormField id="email" label={role === "employer" ? tr("Business email") : tr("Email address")} error={state.errors?.email}>
          {(a11y) => (
            <IconInput {...a11y} icon={MailIcon} name="email" type="email" inputMode="email" autoComplete="username" required
              defaultValue={state.email} />
          )}
        </FormField>
        <FormField id="password" label={tr("Password")} error={state.errors?.password}>
          {(a11y) => <PasswordInput {...a11y} name="password" autoComplete="current-password" required />}
        </FormField>
        <Link href="/forgot-password" className="-my-3 inline-flex min-h-11 items-center self-start rounded text-sm font-medium text-primary hover:underline">
          {tr("Forgot password?")}
        </Link>
        {state.message && <p role="alert" className="rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">{tr(state.message)}</p>}
        <SubmitButton pending={pending} label={tr("Log in")} pendingLabel={tr("Logging in…")} />
      </form>

      <GoogleButton role={role} mode="login" />

      <p className="mt-8 text-sm text-muted-foreground">
        {tr("New to JOB MATCHY?")}{" "}
        <Link href={copy.register} className="font-medium text-primary hover:underline">{tr("Create an account")}</Link>
      </p>
    </div>
  );
}
