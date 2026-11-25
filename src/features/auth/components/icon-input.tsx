import type { LucideIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export const authInput =
  "h-13 rounded-xl border-primary-900/15 bg-primary-50/40 pl-12 text-base transition-[background-color,border-color,box-shadow] hover:bg-primary-50 focus-visible:border-ring focus-visible:bg-background md:text-base";

export function IconInput({ icon: Icon, className, ...props }: React.ComponentProps<typeof Input> & { icon: LucideIcon }) {
  return (
    <div className="group/field relative">
      <Icon aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-[1.15rem] -translate-y-1/2 text-muted-foreground transition-colors group-focus-within/field:text-primary" />
      <Input {...props} className={cn(authInput, className)} />
    </div>
  );
}
