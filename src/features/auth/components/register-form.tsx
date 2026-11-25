"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { ArrowLeftIcon, Building2Icon, CheckIcon, MailIcon, PhoneIcon, UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Stepper } from "@/components/ui/stepper";
import { cn } from "@/lib/utils";
import { registerAccount, sendCode, verifyCode } from "../actions";
import { AFTER_REGISTER } from "../redirects";
import { CODE_LENGTH, PASSWORD_RULES, validate } from "../schema";
import type { ActionResult, FieldErrors, RegisterField, RegisterValues, Role } from "../types";
import { FormField } from "./form-field";
import { GoogleButton } from "./google-button";
import { IconInput } from "./icon-input";
import { PasswordInput } from "./password-input";
import { RoleSwitch } from "./role-switch";
import { SubmitButton } from "./submit-button";
import { useT } from "#i18n";

const RESEND_SECONDS = 120;
const STEPS = ["Email", "Verify", "Details", "Password"] as const;
const STEP_FIELDS: RegisterField[][] = [["email"], ["code"], ["name", "phone"], ["password", "confirm"]];
const EMPTY: RegisterValues = { email: "", code: "", name: "", phone: "", password: "", confirm: "" };

const COPY = {
  jobseeker: {
    emailLabel: "Email address",
    emailPlaceholder: "you@example.com",
    nameLabel: "Full name",
    nameAutoComplete: "name",
    detailsTitle: "Tell us about you",
    detailsLead: "Employers see your name when you match.",
    doneTitle: "You're in",
    home: AFTER_REGISTER.jobseeker,
    login: "/jobseeker-login",
  },
  employer: {
    emailLabel: "Business email",
    emailPlaceholder: "company@example.com",
    nameLabel: "Company name",
    nameAutoComplete: "organization",
    detailsTitle: "Tell us about your company",
    detailsLead: "Candidates see this name on your jobs.",
    doneTitle: "Your company account is ready",
    home: AFTER_REGISTER.employer,
    login: "/login",
  },
} as const;

const ENTER = "animate-in fade-in slide-in-from-right-6 duration-300 motion-reduce:animate-none";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function RegisterForm({ role }: { role: Role }) {
  const tr = useT();
  const copy = COPY[role];
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const [sentTo, setSentTo] = useState<string>();
  const [verifiedEmail, setVerifiedEmail] = useState<string>();
  const [cooldown, setCooldown] = useState(0);
  const [done, setDone] = useState(false);
  const [pending, startTransition] = useTransition();
  const heading = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const moved = useRef(false);

  const email = values.email.trim();

  // Move focus to the new step's heading, but not on first load.
  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [step, done]);

  const counting = cooldown > 0;
  useEffect(() => {
    if (!counting) return;
    const timer = setInterval(() => setCooldown((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [counting]);

  function set(field: RegisterField, value: string) {
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  }

  function goTo(next: number) {
    moved.current = true;
    setErrors({});
    setMessage(undefined);
    setNotice(undefined);
    setStep(next);
  }

  function focusFirstError() {
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("input[aria-invalid=true]")?.focus());
  }

  /** Shows a failed result, going back to the step that owns the field if needed. */
  function showFailure(result: Extract<ActionResult, { ok: false }>) {
    const failed = result.errors ?? {};
    const owner = STEP_FIELDS.findIndex((fields) => fields.some((f) => failed[f]));
    if (owner >= 0 && owner !== step) {
      goTo(owner);
      if (owner <= 1) setVerifiedEmail(undefined);
      if (owner === 1) setValues((v) => ({ ...v, code: "" }));
    }
    setErrors(failed);
    setMessage(result.message);
    if (owner >= 0) focusFirstError();
  }

  async function requestCode() {
    const result = await sendCode(email);
    if (!result.ok) return showFailure(result);
    setValues((v) => ({ ...v, code: "" }));
    setSentTo(email);
    setVerifiedEmail(undefined);
    setCooldown(RESEND_SECONDS);
    return true;
  }

  async function submitStep(current: RegisterValues) {
    if (step === 0) {
      if (email === verifiedEmail) return goTo(2);
      if (email === sentTo && counting) return goTo(1);
      if (await requestCode()) goTo(1);
      return;
    }
    if (step === 1) {
      if (email === verifiedEmail) return goTo(2);
      const result = await verifyCode(email, current.code);
      if (!result.ok) return showFailure(result);
      setVerifiedEmail(email);
      return goTo(2);
    }
    if (step === 2) return goTo(3);

    const referral = new URLSearchParams(window.location.search).get("ref") ?? undefined;
    const result = await registerAccount(role, current, referral);
    if (!result.ok) return showFailure(result);
    moved.current = true;
    setValues(EMPTY);
    if (result.signedIn) return router.replace(copy.home);
    setDone(true);
  }

  function submit(current = values) {
    if (pending) return;
    setMessage(undefined);
    setNotice(undefined);
    const found = validate(current, STEP_FIELDS[step], role);
    setErrors(found);
    if (Object.keys(found).length > 0) return focusFirstError();
    startTransition(async () => {
      try {
        await submitStep(current);
      } catch {
        setMessage(tr("Something went wrong. Check your connection and try again."));
      }
    });
  }

  function resend() {
    setMessage(undefined);
    startTransition(async () => {
      try {
        if (await requestCode()) setNotice(tr("We sent a new code."));
      } catch {
        setMessage(tr("Something went wrong. Check your connection and try again."));
      }
    });
  }

  if (done) {
    return (
      <div className="flex flex-col items-start animate-in fade-in slide-in-from-bottom-4 duration-500 motion-reduce:animate-none">
        <span className="flex size-16 items-center justify-center rounded-full bg-accent text-accent-foreground ring-8 ring-accent/20">
          <CheckIcon aria-hidden className="size-8" />
        </span>
        <h1 ref={heading} tabIndex={-1} className="mt-6 font-heading text-3xl font-bold tracking-tight outline-none sm:text-4xl">
          {copy.doneTitle}
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          {tr("Your account is ready. Log in to continue.")}
        </p>
        <Button asChild size="xl" className="mt-8 h-13 rounded-xl px-7 font-semibold shadow-lg shadow-primary/25">
          <Link href={`${copy.login}?next=${copy.home}`}>{tr("Log in")}</Link>
        </Button>
      </div>
    );
  }

  const strength = PASSWORD_RULES.filter(({ test }) => test.test(values.password)).length;
  const titles = [
    [tr("Create your account"), role === "employer" ? tr("Start hiring across Nepal.") : tr("Find work that fits you.")],
    [tr("Check your email"), tr("Enter the code we sent to {0}.", sentTo ?? email)],
    [copy.detailsTitle, copy.detailsLead],
    [tr("Choose a password"), tr("You'll use it with your email to log in.")],
  ];
  const buttons = [tr("Send code"), tr("Verify email"), tr("Continue"), tr("Create account")];
  const pendingButtons = [tr("Sending code…"), tr("Verifying…"), tr("Continue"), tr("Creating account…")];

  return (
    <div>
      {step === 0 && (
        <div className="mb-8">
          <RoleSwitch role={role} page="register" />
        </div>
      )}
      <Stepper steps={STEPS} current={step} />

      <div key={`title-${step}`} className={cn("mt-10", step > 0 && ENTER)}>
        {step > 0 && (
          <button
            type="button"
            disabled={pending}
            onClick={() => goTo(step === 2 ? 0 : step - 1)}
            className="mb-3 inline-flex min-h-11 items-center gap-1.5 rounded text-sm font-medium text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
          >
            <ArrowLeftIcon aria-hidden className="size-4" />
            {step === 1 ? tr("Change email") : tr("Back")}
          </button>
        )}
        <h1 ref={heading} tabIndex={-1} className="font-heading text-3xl font-bold tracking-tight outline-none sm:text-4xl">
          <span className="sr-only">{tr("Step {0} of {1}:", step + 1, STEPS.length)}{" "}</span>
          {titles[step][0]}
        </h1>
        <p className="mt-2 break-words text-muted-foreground">{titles[step][1]}</p>
      </div>

      <form
        key={`form-${step}`}
        ref={form}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className={cn("mt-7 flex flex-col gap-5", step > 0 && ENTER)}
      >
        {step === 0 && (
          <FormField id="email" label={copy.emailLabel} error={errors.email}>
            {(a11y) => (
              <IconInput {...a11y} icon={MailIcon} name="email" type="email" inputMode="email" autoComplete="email" required
                placeholder={copy.emailPlaceholder} value={values.email} onChange={(e) => set("email", e.target.value)} />
            )}
          </FormField>
        )}

        {step === 1 && (
          <>
            <FormField id="code" label={tr("Verification code")} error={errors.code}>
              {(a11y) => (
                <InputOTP {...a11y} name="code" maxLength={CODE_LENGTH} inputMode="numeric" autoComplete="one-time-code"
                  pattern="^\d+$" value={values.code} onChange={(code) => set("code", code)}
                  onComplete={(code: string) => submit({ ...values, code })}>
                  <InputOTPGroup className="w-full gap-1.5 sm:gap-2.5">
                    {Array.from({ length: CODE_LENGTH }, (_, i) => (
                      <InputOTPSlot key={i} index={i} aria-invalid={Boolean(errors.code)} className="h-14 w-full flex-1 rounded-xl border border-primary-900/20 bg-primary-50/40 font-heading text-2xl font-bold first:rounded-xl first:border last:rounded-xl data-[active=true]:bg-background" />
                    ))}
                  </InputOTPGroup>
                </InputOTP>
              )}
            </FormField>
            <p className="text-sm text-muted-foreground">
              {counting ? (
                <>{tr("You can ask for a new code in")}{" "}<span className="font-medium text-foreground tabular-nums">{clock(cooldown)}</span>.</>
              ) : (
                <button type="button" onClick={resend} disabled={pending} className="min-h-11 rounded font-medium text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50">
                  {tr("Send a new code")}
                </button>
              )}
            </p>
          </>
        )}

        {step === 2 && (
          <>
            <FormField id="name" label={copy.nameLabel} error={errors.name}>
              {(a11y) => (
                <IconInput {...a11y} icon={role === "employer" ? Building2Icon : UserIcon} name="name" autoComplete={copy.nameAutoComplete} required
                  value={values.name} onChange={(e) => set("name", e.target.value)} />
              )}
            </FormField>
            <FormField id="phone" label={tr("Phone number")} error={errors.phone} hint={tr("10 digits, without +977")}>
              {(a11y) => (
                <div className="relative">
                  <span aria-hidden className="pointer-events-none absolute inset-y-0 left-12 z-10 flex items-center text-base font-medium text-muted-foreground">+977</span>
                  <IconInput {...a11y} icon={PhoneIcon} name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" required className="pl-25"
                    placeholder={tr("98XXXXXXXX")} value={values.phone}
                    onChange={(e) => set("phone", e.target.value.replace(/\D/g, "").replace(/^977(?=\d{10})/, "").slice(0, 10))} />
                </div>
              )}
            </FormField>
          </>
        )}

        {step === 3 && (
          <>
            {/* Lets password managers save the right username. */}
            <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
            <FormField id="password" label={tr("Password")} error={errors.password}>
              {(a11y) => (
                <PasswordInput {...a11y} name="password" autoComplete="new-password" required
                  value={values.password} onChange={(e) => set("password", e.target.value)} />
              )}
            </FormField>
            <div aria-hidden className="-mt-2 flex gap-1.5">
              {PASSWORD_RULES.map(({ label }, i) => (
                <span key={label} className={cn("h-1 flex-1 rounded-full transition-colors", i < strength ? (strength === PASSWORD_RULES.length ? "bg-primary" : "bg-accent") : "bg-muted")} />
              ))}
            </div>
            <ul aria-label={tr("Password rules")} className="grid grid-cols-1 gap-1.5 text-sm sm:grid-cols-2">
              {PASSWORD_RULES.map(({ label, test }) => {
                const met = test.test(values.password);
                return (
                  <li key={label} className={cn("flex items-center gap-2", met ? "text-primary" : "text-muted-foreground")}>
                    <span aria-hidden className={cn("flex size-4 shrink-0 items-center justify-center rounded-full border", met && "border-primary bg-primary text-white")}>
                      {met && <CheckIcon className="size-3" />}
                    </span>
                    {tr(label)}
                    <span className="sr-only">{met ? tr(" (met)") : tr(" (not met)")}</span>
                  </li>
                );
              })}
            </ul>
            <FormField id="confirm" label={tr("Confirm password")} error={errors.confirm}>
              {(a11y) => (
                <PasswordInput {...a11y} name="confirm" autoComplete="new-password" required
                  value={values.confirm} onChange={(e) => set("confirm", e.target.value)} />
              )}
            </FormField>
          </>
        )}

        {message && <p role="alert" className="rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">{tr(message)}</p>}
        <p role="status" className={notice ? "text-sm text-primary" : "sr-only"}>{notice}</p>

        <SubmitButton pending={pending} label={buttons[step]} pendingLabel={pendingButtons[step]} />

        {step === 3 && (
          <p className="text-sm text-muted-foreground">
            {tr("By creating an account, you agree to our")}{" "}
            <a href="/terms" target="_blank" className="font-medium text-primary hover:underline">{tr("terms")}</a>{" "}{tr("and")}{" "}
            <a href="/privacy" target="_blank" className="font-medium text-primary hover:underline">{tr("privacy policy")}</a>.
          </p>
        )}
      </form>

      {step === 0 && <GoogleButton role={role} mode="register" />}

      <p className="mt-8 text-sm text-muted-foreground">
        {tr("Already have an account?")}{" "}
        <Link href={copy.login} className="font-medium text-primary hover:underline">{tr("Log in")}</Link>
      </p>
    </div>
  );
}
