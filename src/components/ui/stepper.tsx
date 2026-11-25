import { CheckIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { useT } from "#i18n"

/** Shows progress through a short flow. `current` is a zero-based index. */
export function Stepper({
  steps,
  current,
  className,
}: {
  steps: readonly string[]
  current: number
  className?: string
}) {
  const tr = useT()
  return (
    <ol aria-label={tr("Progress")} className={cn("flex", className)}>
      {steps.map((label, i) => {
        const done = i < current
        const active = i === current
        return (
          <li
            key={label}
            aria-current={active ? "step" : undefined}
            className="relative flex flex-1 flex-col items-center gap-2.5 text-center"
          >
            {i > 0 && (
              <span
                aria-hidden
                className="absolute top-[1.0625rem] right-[calc(50%+1.6rem)] left-[calc(-50%+1.6rem)] h-0.5 overflow-hidden rounded-full bg-border"
              >
                <span
                  className={cn(
                    "block h-full origin-left bg-primary transition-transform duration-500 ease-out motion-reduce:transition-none",
                    i > current && "scale-x-0"
                  )}
                />
              </span>
            )}
            <span
              className={cn(
                "flex size-9 items-center justify-center rounded-full text-sm font-semibold transition-[background-color,color,box-shadow] duration-300",
                done && "bg-primary text-primary-foreground",
                active &&
                  "bg-primary text-primary-foreground ring-4 ring-accent",
                !done && !active && "bg-muted text-muted-foreground"
              )}
            >
              {done ? (
                <CheckIcon
                  aria-hidden
                  className="size-4 animate-in zoom-in-50 motion-reduce:animate-none"
                />
              ) : (
                i + 1
              )}
            </span>
            <span
              className={cn(
                steps.length > 4 ? "text-xs max-sm:sr-only" : "text-xs sm:text-sm",
                active ? "font-semibold text-foreground" : "text-muted-foreground"
              )}
            >
              {tr(label)}
              {done && <span className="sr-only"> {tr("(done)")}</span>}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
