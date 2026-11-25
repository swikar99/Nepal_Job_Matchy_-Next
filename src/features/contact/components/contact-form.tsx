"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { control } from "@/features/profile/components/fields";
import { cn } from "@/lib/utils";
import { sendContactMessage } from "../actions";
import type { ContactFields, ContactState } from "../schema";
import { useT } from "#i18n";

const FIELDS: { name: keyof ContactFields; label: string; type?: string; autoComplete?: string; optional?: boolean }[] = [
  { name: "name", label: "Your name", autoComplete: "name" },
  { name: "email", label: "Email address", type: "email", autoComplete: "email" },
  { name: "subject", label: "Subject" },
  { name: "address", label: "Address (optional)", autoComplete: "street-address", optional: true },
];

const initial: ContactState = { status: "idle" };

export function ContactForm() {
  const tr = useT();
  const [state, action, pending] = useActionState(sendContactMessage, initial);

  if (state.status === "success") {
    return (
      <div role="status" className="self-start rounded-3xl bg-primary-50 p-10">
        <h2 className="font-heading text-2xl font-bold text-primary">{tr("Message sent")}</h2>
        <p className="mt-2">{tr("Thanks for writing. We'll reply to your email as soon as we can.")}</p>
      </div>
    );
  }

  const aria = (name: keyof ContactFields) => ({
    "aria-invalid": Boolean(state.errors?.[name]),
    "aria-describedby": state.errors?.[name] ? `${name}-error` : undefined,
  });
  const error = (name: keyof ContactFields) =>
    state.errors?.[name] && <p id={`${name}-error`} className="text-sm text-destructive">{tr(state.errors[name])}</p>;

  return (
    <form action={action} noValidate className="grid grid-cols-1 content-start self-start gap-x-5 gap-y-6 rounded-3xl border bg-card p-5 shadow-lift sm:grid-cols-2 sm:p-10">
      {FIELDS.map(({ name, label, type = "text", autoComplete, optional }) => (
        <div key={name} className="space-y-1.5">
          <Label htmlFor={name}>{tr(label)}</Label>
          <Input id={name} name={name} type={type} autoComplete={autoComplete} required={!optional}
            defaultValue={state.values?.[name]} className={control} {...aria(name)} />
          {error(name)}
        </div>
      ))}
      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor="message">{tr("Message")}</Label>
        <Textarea id="message" name="message" required rows={6} defaultValue={state.values?.message} className={cn(control, "h-auto min-h-40 py-3")} {...aria("message")} />
        {error("message")}
      </div>
      <div className="sm:col-span-2">
        {state.message && <p role="alert" className="mb-4 text-destructive">{tr(state.message)}</p>}
        <Button type="submit" size="xl" className="w-full px-8 sm:h-13 sm:w-auto" disabled={pending}>{pending ? tr("Sending…") : tr("Send message")}</Button>
      </div>
    </form>
  );
}
