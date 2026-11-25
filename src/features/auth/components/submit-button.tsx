import { ArrowRightIcon, LoaderCircleIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export function SubmitButton({ pending, label, pendingLabel }: { pending: boolean; label: string; pendingLabel: string }) {
  return (
    <Button
      type="submit"
      size="xl"
      disabled={pending}
      className="group/submit mt-1 h-13 w-full rounded-xl font-semibold shadow-lg shadow-primary/25 hover:bg-primary-600 hover:shadow-xl hover:shadow-primary/30 disabled:opacity-70"
    >
      {pending ? pendingLabel : label}
      {pending ? (
        <LoaderCircleIcon aria-hidden className="size-5 animate-spin" />
      ) : (
        <ArrowRightIcon aria-hidden className="size-5 transition-transform group-hover/submit:translate-x-1 motion-reduce:transition-none" />
      )}
    </Button>
  );
}
