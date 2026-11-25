"use client";

import { useEffect, useState } from "react";
import { CheckIcon, FileTextIcon, ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { DOCUMENT_TYPES, IMAGE_TYPES } from "../options";
import { checkFile } from "../validation";
import { useT } from "#i18n";

const MAX_SIDE = 800;

/** Shrinks big photos in the browser, so uploads are quick on mobile data. */
async function shrink(file: File, maxSide: number): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 500_000) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    // PNG keeps a logo's transparent background.
    const type = file.type === "image/png" ? "image/png" : "image/jpeg";
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, type, 0.88));
    const extension = type === "image/png" ? "png" : "jpg";
    return blob ? new File([blob], `${file.name.replace(/\.\w+$/, "")}.${extension}`, { type }) : file;
  } catch {
    return file;
  }
}

export function FileField({ id, label, hint, kind, file, saved, error, onChange, round, maxSide = MAX_SIDE }: {
  maxSide?: number;
  id: string;
  label: string;
  hint: string;
  kind: "image" | "document";
  file: File | null;
  saved: boolean;
  error?: string;
  onChange: (file: File | null, error?: string) => void;
  round?: boolean;
}) {
  const tr = useT();
  const [preview, setPreview] = useState<string>();
  const Icon = kind === "image" ? ImageIcon : FileTextIcon;

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  async function choose(chosen: File | undefined) {
    if (!chosen) return;
    const typeProblem = checkFile(new File([], chosen.name, { type: chosen.type }), kind);
    if (typeProblem) return onChange(null, typeProblem);
    const ready = kind === "image" ? await shrink(chosen, maxSide) : chosen;
    const problem = checkFile(ready, kind);
    if (problem) return onChange(null, problem);
    setPreview(kind === "image" ? URL.createObjectURL(ready) : undefined);
    onChange(ready);
  }

  return (
    <div>
      <label
        htmlFor={id}
        className={cn(
          "flex cursor-pointer items-center gap-4 rounded-2xl border border-dashed border-primary-900/25 p-4 transition-colors hover:bg-primary-50 has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
          error && "border-destructive",
        )}
      >
        <span className={cn("flex size-16 shrink-0 items-center justify-center overflow-hidden bg-primary-100 text-primary", round ? "rounded-full" : "rounded-xl")}>
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element -- a local preview, not a remote image
            <img src={preview} alt="" className="size-full object-cover" />
          ) : saved || file ? <CheckIcon aria-hidden className="size-6" /> : <Icon aria-hidden className="size-6" />}
        </span>
        <span className="min-w-0">
          <span className="block font-semibold">{tr(label)}</span>
          <span className="block text-sm break-words text-muted-foreground">{file ? file.name : saved ? tr("Added. Choose a file to replace it.") : hint}</span>
        </span>
        <input
          id={id}
          type="file"
          accept={(kind === "image" ? IMAGE_TYPES : DOCUMENT_TYPES).join(",")}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-note` : undefined}
          onChange={(e) => {
            void choose(e.target.files?.[0]);
            e.target.value = "";
          }}
          className="sr-only"
        />
      </label>
      {error && <p id={`${id}-note`} className="mt-1.5 text-sm text-destructive">{tr(error)}</p>}
    </div>
  );
}
