import { Label } from "@/components/ui/label";
import { useT } from "#i18n";

/** Label, control and error, wired together for screen readers. */
export function FormField({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => React.ReactNode;
}) {
  const tr = useT();
  const note = error ?? hint;
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{tr(label)}</Label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": note ? `${id}-note` : undefined })}
      {note && (
        <p id={`${id}-note`} className={error ? "text-sm text-destructive" : "text-sm text-muted-foreground"}>
          {tr(note)}
        </p>
      )}
    </div>
  );
}
