import { cn } from "@/lib/utils";

/**
 * Page content. From 1280px it's exactly 80% of the space it's given; on smaller
 * screens it fills the space up to the gutters (16px, 24px from sm, 32px from lg).
 * Inside an inset banner, `inset` adds the banner's margins back, so wide screens
 * line up with the rest of the page. `wide` fills the screen up to the gutters,
 * for the dashboards.
 */
export function Container({ className, inset, wide, ...props }: React.ComponentProps<"div"> & { inset?: boolean; wide?: boolean }) {
  return (
    <div
      className={cn(
        "mx-auto",
        wide
          ? "w-[min(100%-2rem,120rem)] sm:w-[min(100%-3rem,120rem)] lg:w-[min(100%-4rem,120rem)]"
          : inset
          ? "w-[min(100%-2rem,64rem)] sm:w-[max(80%+1.2rem,min(100%-3rem,64rem))] lg:w-[max(80%+1.2rem,min(100%-4rem,64rem))]"
          : "w-[min(100%-2rem,64rem)] sm:w-[max(80%,min(100%-3rem,64rem))] lg:w-[max(80%,min(100%-4rem,64rem))]",
        className,
      )}
      {...props}
    />
  );
}
