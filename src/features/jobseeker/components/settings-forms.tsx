"use client";

import { useActionState, useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { FormField } from "@/features/auth/components/form-field";
import { PasswordInput } from "@/features/auth/components/password-input";
import { control } from "@/features/profile/components/fields";
import { changePassword, deleteAccount, savePreference } from "../actions";
import type { Preference } from "../types";
import { useT } from "#i18n";

function PreferenceRow({ preference }: { preference: Preference }) {
  const tr = useT();
  const [saved, setSaved] = useOptimistic(preference.on);
  const [, start] = useTransition();
  return (
    <li className="flex items-center justify-between gap-6 py-3">
      <label htmlFor={`pref-${preference.key}`} className="min-w-0 flex-1 cursor-pointer py-1 font-medium">{tr(preference.label)}</label>
      <Switch id={`pref-${preference.key}`} checked={saved} onCheckedChange={(on) => start(async () => {
        setSaved(on);
        const result = await savePreference(preference.key, on).catch(() => ({ ok: false }));
        if (!result.ok) toast.error(tr("That setting didn't save. Try again."));
      })} />
    </li>
  );
}
export const PreferenceList = ({ preferences }: { preferences: Preference[] }) => (
  <ul className="divide-y">{preferences.map((p) => <PreferenceRow key={p.key} preference={p} />)}</ul>
);

const alertOf = (state: Awaited<ReturnType<typeof changePassword>> | null) =>
  state && !state.ok ? (state.expired ? "Your session has ended. Log in again." : state.message) : undefined;
const errorsOf = (state: Awaited<ReturnType<typeof changePassword>> | null) => (state && !state.ok ? (state.errors ?? {}) : {});
const Alert = ({ text }: { text?: string }) => {
  const tr = useT();
  return text && <p role="alert" className="rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">{tr(text)}</p>;
};

export function PasswordForm() {
  const tr = useT();
  const [state, action, pending] = useActionState(changePassword, null);
  const errors = errorsOf(state);
  const fields = [
    { id: "current_password", label: tr("Current password"), auto: "current-password" },
    { id: "new_password", label: tr("New password"), auto: "new-password" },
    { id: "confirm_password", label: tr("Confirm new password"), auto: "new-password" },
  ];
  return (
    <form action={action} noValidate className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      {fields.map(({ id, label, auto }) => (
        <FormField key={id} id={id} label={tr(label)} error={errors[id]}>{(a11y) => <PasswordInput {...a11y} name={id} autoComplete={auto} />}</FormField>
      ))}
      </div>
      <Alert text={alertOf(state)} />
      {state?.ok && <p role="status" className="rounded-lg bg-emerald-100 px-4 py-3 text-emerald-900">{tr("Your password has been changed.")}</p>}
      <Button type="submit" size="xl" disabled={pending} className="w-full rounded-xl sm:w-auto">{pending ? tr("Saving…") : tr("Change password")}</Button>
    </form>
  );
}

export function DeleteForm() {
  const tr = useT();
  const [state, action, pending] = useActionState(deleteAccount, null);
  const errors = errorsOf(state);
  return (
    <form action={action} noValidate className="mt-5 space-y-5">
      <FormField id="password" label={tr("Your password")} error={errors.password}>{(a11y) => <PasswordInput {...a11y} name="password" autoComplete="current-password" />}</FormField>
      <FormField id="confirm" label={tr("Type DELETE to confirm")} error={errors.confirm}>{(a11y) => <Input {...a11y} name="confirm" autoComplete="off" className={control} />}</FormField>
      <Alert text={alertOf(state)} />
      <Button type="submit" size="xl" variant="destructive" disabled={pending} className="w-full rounded-xl sm:w-auto">{pending ? tr("Deleting…") : tr("Delete my account")}</Button>
    </form>
  );
}
