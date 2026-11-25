"use client";

import { useEffect, useId, useState } from "react";
import { PlusIcon, XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { FormField } from "@/features/auth/components/form-field";
import type { Option } from "../types";
import { control } from "./fields";
import { useT } from "#i18n";

/** Several short values, with suggestions from a lookup. */
export function TagInput({ id, label, hint, kind, value, onChange, max, placeholder }: {
  id: string;
  label: string;
  hint?: string;
  kind: "skills" | "positions";
  value: string[];
  onChange: (value: string[]) => void;
  max: number;
  placeholder?: string;
}) {
  const tr = useT();
  const listId = useId();
  const [text, setText] = useState("");
  const [found, setFound] = useState<{ q: string; names: string[] }>({ q: "", names: [] });
  const [active, setActive] = useState(-1);
  const query = text.trim();

  useEffect(() => {
    if (query.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/lookups/${kind}?q=${encodeURIComponent(query)}`, { signal: controller.signal });
        const options: Option[] = res.ok ? await res.json() : [];
        setFound({ q: query, names: options.map((o) => o.name) });
        setActive(-1);
      } catch {
        // Suggestions are optional; typing still works.
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, kind]);

  const has = (name: string) => value.some((v) => v.toLowerCase() === name.toLowerCase());
  const options = query.length >= 2 && found.q === query ? found.names.filter((name) => !has(name)) : [];
  const full = value.length >= max;

  function add(name: string) {
    const clean = name.trim().replace(/,+$/, "").slice(0, 100);
    if (clean && !has(clean) && !full) onChange([...value, clean]);
    setText("");
    setActive(-1);
  }

  return (
    <FormField id={id} label={tr(label)} hint={full ? tr("You've added the most allowed ({0}).", max) : hint}>
      {(a11y) => (
        <div>
          {value.length > 0 && (
            <ul aria-label={tr("{0}, added", label)} className="mb-2.5 flex flex-wrap gap-2">
              {value.map((tag) => (
                <li key={tag} className="flex max-w-full items-center gap-1 rounded-[1.125rem] bg-primary py-1.5 pr-1.5 pl-3.5 text-sm font-medium text-white">
                  <span className="min-w-0 break-words">{tag}</span>
                  <button type="button" onClick={() => onChange(value.filter((v) => v !== tag))} aria-label={tr("Remove {0}", tag)}
                    className="relative flex size-6 shrink-0 items-center after:absolute after:-inset-2.5 justify-center rounded-full outline-none hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white">
                    <XIcon className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="relative">
            <input
              {...a11y}
              role="combobox"
              aria-expanded={options.length > 0}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
              autoComplete="off"
              disabled={full}
              placeholder={placeholder}
              value={text}
              onChange={(e) => {
                if (e.target.value.endsWith(",")) add(e.target.value);
                else setText(e.target.value);
              }}
              onBlur={() => query && add(query)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && query) {
                  e.preventDefault();
                  add(active >= 0 ? options[active] : query);
                } else if (e.key === "ArrowDown" && options.length) {
                  e.preventDefault();
                  setActive((i) => (i + 1) % options.length);
                } else if (e.key === "ArrowUp" && options.length) {
                  e.preventDefault();
                  setActive((i) => (i <= 0 ? options.length - 1 : i - 1));
                } else if (e.key === "Escape") {
                  setFound({ q: "", names: [] });
                } else if (e.key === "Backspace" && !text && value.length) {
                  onChange(value.slice(0, -1));
                }
              }}
              className={cn(control, "pr-13")}
            />
            <button type="button" onClick={() => add(query)} disabled={!query || full} aria-label={tr("Add {0}", label.toLowerCase())}
              className="absolute inset-y-1.5 right-1.5 flex w-9 after:absolute after:-inset-1 items-center justify-center rounded-lg bg-primary text-white outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:bg-transparent disabled:text-muted-foreground">
              <PlusIcon className="size-4" />
            </button>
            <ul id={listId} role="listbox" aria-label={tr("Suggestions")} hidden={options.length === 0}
              className="absolute inset-x-0 top-full z-20 mt-1.5 max-h-64 overflow-y-auto rounded-xl border bg-popover p-1.5 shadow-xl">
              {options.map((name, i) => (
                <li key={name} id={`${listId}-${i}`} role="option" aria-selected={i === active}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    add(name);
                  }}
                  className={cn("cursor-pointer rounded-lg px-3 py-2.5 hover:bg-primary-50", i === active && "bg-primary-50")}>
                  {name}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </FormField>
  );
}
