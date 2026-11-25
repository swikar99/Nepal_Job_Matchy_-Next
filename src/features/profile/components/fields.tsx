"use client";

import { ChevronDownIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/features/auth/components/form-field";
import { cn } from "@/lib/utils";
import type { Option } from "../types";
import { useT } from "#i18n";

export const control =
  "h-12 w-full rounded-xl border border-input bg-background px-4 shadow-xs text-base transition-[background-color,border-color,box-shadow] outline-none hover:border-primary-300 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 disabled:opacity-50 md:text-base";

type Base = { id: string; label: string; error?: string; hint?: string };

export function TextField({ id, label, error, hint, className, ...props }: Base & React.ComponentProps<typeof Input>) {
  const tr = useT();
  return (
    <FormField id={id} label={tr(label)} error={error} hint={tr(hint)}>
      {(a11y) => <Input {...a11y} {...props} name={id} className={cn(control, className)} />}
    </FormField>
  );
}

export function TextAreaField({ id, label, error, hint, ...props }: Base & React.ComponentProps<typeof Textarea>) {
  const tr = useT();
  return (
    <FormField id={id} label={tr(label)} error={error} hint={tr(hint)}>
      {(a11y) => <Textarea {...a11y} rows={4} {...props} name={id} className={cn(control, "h-auto min-h-28 py-3")} />}
    </FormField>
  );
}

export function SelectField({ id, label, error, hint, options, placeholder, ...props }: Base & {
  options: (string | Option | { value: string; label: string })[];
  placeholder?: string;
} & Omit<React.ComponentProps<"select">, "id">) {
  const tr = useT();
  return (
    <FormField id={id} label={tr(label)} error={error} hint={tr(hint)}>
      {(a11y) => (
        <div className="relative">
          <select {...a11y} {...props} name={id} className={cn(control, "appearance-none pr-11")}>
            {placeholder && <option value="">{placeholder}</option>}
            {options.map((option) => {
              const [value, text] =
                typeof option === "string" ? [option, option]
                : "id" in option ? [String(option.id), option.name]
                : [option.value, option.label];
              return <option key={value} value={value}>{tr(text)}</option>;
            })}
          </select>
          <ChevronDownIcon aria-hidden className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted-foreground" />
        </div>
      )}
    </FormField>
  );
}

export function CheckField({ id, label, checked, onChange }: { id: string; label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  const tr = useT();
  return (
    <label htmlFor={id} className="flex min-h-11 cursor-pointer items-center gap-3 text-base">
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-5 shrink-0 rounded accent-primary" />
      {tr(label)}
    </label>
  );
}

/** Pill choices: one (radio) or several (checkbox). */
export function Pills({ legend, name, options, value, onChange, multiple }: {
  legend: string;
  name: string;
  options: { value: string; label: string }[];
  value: string[];
  onChange: (value: string[]) => void;
  multiple?: boolean;
}) {
  const tr = useT();
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{tr(legend)}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const on = value.includes(option.value);
          return (
            <label
              key={option.value}
              className={cn(
                "flex cursor-pointer items-center rounded-full border px-4 py-2 text-sm max-md:min-h-11 font-medium transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                on ? "border-primary bg-primary text-white" : "border-primary-900/15 hover:bg-primary-50",
              )}
            >
              <input
                type={multiple ? "checkbox" : "radio"}
                name={name}
                checked={on}
                onChange={() => onChange(!multiple ? [option.value] : on ? value.filter((v) => v !== option.value) : [...value, option.value])}
                className="sr-only"
              />
              {tr(option.label)}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
