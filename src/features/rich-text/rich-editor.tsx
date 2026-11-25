"use client";

import { useEffect, useId, useRef, useState } from "react";
import { BoldIcon, Heading3Icon, ItalicIcon, ListIcon, ListOrderedIcon, Redo2Icon, UnderlineIcon, Undo2Icon, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { cleanHtml, toText } from "./clean";
import { richStyles } from "./rich-text";
import { useT } from "#i18n";

type Tool = { command: string; label: string; icon: LucideIcon; keys?: string };
const TOOLS: Tool[][] = [
  [{ command: "bold", label: "Bold", icon: BoldIcon, keys: "Control+B" }, { command: "italic", label: "Italic", icon: ItalicIcon, keys: "Control+I" }, { command: "underline", label: "Underline", icon: UnderlineIcon, keys: "Control+U" }],
  [{ command: "heading", label: "Heading", icon: Heading3Icon }, { command: "insertUnorderedList", label: "Bullet list", icon: ListIcon }, { command: "insertOrderedList", label: "Numbered list", icon: ListOrderedIcon }],
  [{ command: "undo", label: "Undo", icon: Undo2Icon }, { command: "redo", label: "Redo", icon: Redo2Icon }],
];
const ALL = TOOLS.flat();

/** Whether the cursor is in a heading, asked of the page rather than remembered. */
function inHeading() {
  const node = document.getSelection()?.anchorNode;
  return Boolean((node instanceof Element ? node : node?.parentElement)?.closest("h3"));
}

/** A text box with basic formatting. `value` sets the starting content; the server cleans what it sends. */
export function RichEditor({ id, label, value, error, hint, onChange, placeholder, rows = 8 }: {
  id: string;
  label: string;
  value: string;
  error?: string;
  hint?: string;
  placeholder?: string;
  rows?: number;
  onChange: (html: string) => void;
}) {
  const tr = useT();
  const labelId = useId();
  const box = useRef<HTMLDivElement>(null);
  // Fixed for the life of the editor: the browser owns the content after this.
  const [start] = useState(() => ({ __html: cleanHtml(value) }));
  const [empty, setEmpty] = useState(() => toText(value) === "");
  const [on, setOn] = useState<string[]>([]);
  const [focus, setFocus] = useState(0);
  const tools = useRef<HTMLDivElement>(null);
  const note = error ?? hint;

  useEffect(() => {
    const update = () => {
      const node = document.getSelection()?.anchorNode;
      if (!node || !box.current?.contains(node)) return;
      const heading = inHeading();
      // Headings are already bold, so Bold doesn't apply to them.
      const active = ALL.filter(({ command }) => command !== "heading" && !(heading && command === "bold") && command !== "undo" && command !== "redo" && document.queryCommandState(command)).map(({ command }) => command);
      if (heading) active.push("heading");
      setOn(active);
    };
    document.addEventListener("selectionchange", update);
    return () => document.removeEventListener("selectionchange", update);
  }, []);

  function changed() {
    const html = box.current?.innerHTML ?? "";
    setEmpty(toText(html) === "" && !/<li/i.test(html));
    onChange(html);
  }

  function run(command: string) {
    box.current?.focus();
    // Deprecated but supported everywhere, and it keeps the browser's undo history.
    document.execCommand("defaultParagraphSeparator", false, "p");
    // Tags rather than inline styles, which are removed when saving.
    document.execCommand("styleWithCSS", false, "false");
    if (command === "heading") document.execCommand("formatBlock", false, inHeading() ? "p" : "h3");
    else if (command !== "bold" || !inHeading()) document.execCommand(command);
    changed();
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label id={labelId} htmlFor={id} className="text-sm leading-none font-medium" onClick={() => box.current?.focus()}>{tr(label)}</label>
      <div className={cn("overflow-hidden rounded-2xl border border-input bg-background shadow-xs transition-[border-color,box-shadow] focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 hover:border-primary-300", error && "border-destructive ring-3 ring-destructive/20")}>
        <div
          ref={tools}
          role="toolbar"
          aria-label={tr("{0} formatting", label)}
          aria-controls={id}
          className="flex flex-wrap items-center gap-1 border-b bg-primary-50 p-2"
          onKeyDown={(e) => {
            const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
            if (!step) return;
            e.preventDefault();
            const next = (focus + step + ALL.length) % ALL.length;
            setFocus(next);
            tools.current?.querySelectorAll("button")[next]?.focus();
          }}
        >
          {TOOLS.map((group, g) => (
            <div key={g} className={cn("flex gap-1", g > 0 && "sm:ml-0.5 sm:border-l sm:border-primary-900/15 sm:pl-1.5")}>
              {group.map(({ command, label: name, icon: Icon, keys }) => {
                const index = ALL.findIndex((t) => t.command === command);
                const toggles = command !== "undo" && command !== "redo";
                return (
                  <button
                    key={command}
                    type="button"
                    title={tr(name)}
                    aria-label={tr(name)}
                    aria-keyshortcuts={keys}
                    aria-pressed={toggles ? on.includes(command) : undefined}
                    tabIndex={index === focus ? 0 : -1}
                    onFocus={() => setFocus(index)}
                    // Keep the selection in the text.
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => run(command)}
                    className={cn("flex size-11 items-center justify-center rounded-xl outline-none transition-colors hover:bg-primary-100 focus-visible:ring-3 focus-visible:ring-ring/50", toggles && on.includes(command) && "bg-primary text-white hover:bg-primary-600")}
                  >
                    <Icon aria-hidden className="size-[1.15rem]" />
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <div className="relative">
          {empty && placeholder && <p aria-hidden className="pointer-events-none absolute top-4 left-4 text-muted-foreground right-4 sm:right-5 sm:left-5">{placeholder}</p>}
          <div
            ref={box}
            id={id}
            role="textbox"
            aria-multiline
            aria-labelledby={labelId}
            aria-invalid={Boolean(error)}
            aria-describedby={note ? `${id}-note` : undefined}
            contentEditable
            suppressContentEditableWarning
            onInput={changed}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              const bold = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b";
              if (bold && inHeading()) return e.preventDefault();
              if (e.key !== "Enter" || e.shiftKey || !inHeading()) return;
              // A new line after a heading is ordinary text.
              e.preventDefault();
              document.execCommand("insertParagraph");
              document.execCommand("formatBlock", false, "p");
            }}
            onPaste={(e) => {
              e.preventDefault();
              const html = e.clipboardData.getData("text/html");
              const text = e.clipboardData.getData("text/plain");
              const pasted = html ? cleanHtml(html) : "";
              if (pasted) document.execCommand("insertHTML", false, pasted);
              else document.execCommand("insertText", false, text);
              changed();
            }}
            onDrop={(e) => e.preventDefault()}
            className={cn("max-h-[32rem] overflow-y-auto px-4 py-4 outline-none sm:px-5", richStyles)}
            style={{ minHeight: `${rows * 1.7}rem` }}
            dangerouslySetInnerHTML={start}
          />
        </div>
      </div>
      {note && <p id={`${id}-note`} className={cn("text-sm", error ? "text-destructive" : "text-muted-foreground")}>{tr(note)}</p>}
    </div>
  );
}
