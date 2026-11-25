import { cn } from "@/lib/utils";

/**
 * Page content: exactly 80% of the space it's given, with fixed gutters on phones.
 * Inside an inset banner, `inset` adds the banner's margins back, so the content
 * lines up with the rest of the page.
 */
export function Container({ className, inset, ...props }: React.ComponentProps<"div"> & { inset?: boolean }) {
  return <div className={cn("mx-auto w-full sm:px-0", inset ? "px-3 sm:w-[calc(80%+1.2rem)]" : "px-5 sm:w-[80%]", className)} {...props} />;
}
