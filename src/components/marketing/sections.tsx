import Image from "next/image";
import Link from "next/link";
import { CheckIcon } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Rings } from "./rings";
import { useT } from "#i18n";

export type Action = { label: string; href: string };

export function PageHero({
  title,
  lead,
  actions = [],
  aside,
  children,
}: {
  title: string;
  lead?: string;
  actions?: Action[];
  aside?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const tr = useT();
  return (
    <section className="p-2 sm:p-3">
      <div className="bg-stage relative isolate overflow-hidden rounded-[2rem] text-white lg:rounded-[2.5rem]">
        <Rings className="-top-16 -right-28 -z-10 w-[40rem] text-white/[0.05] max-md:hidden" />
        <Container inset className={cn("py-12 sm:py-24", aside && "grid grid-cols-1 items-center gap-12 sm:py-20 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]")}>
          <div className="max-w-3xl">
            <h1 className="font-heading text-4xl leading-[1.05] font-bold tracking-[-0.025em] text-balance sm:text-5xl lg:text-6xl">{tr(title)}</h1>
            {lead && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-pretty text-primary-100 sm:text-xl">{tr(lead)}</p>}
            <Actions actions={actions} onDark className="mt-9" />
          </div>
          {aside}
          {children}
        </Container>
      </div>
    </section>
  );
}

export function Actions({ actions, className, onDark }: { actions: Action[]; className?: string; onDark?: boolean }) {
  const tr = useT();
  if (actions.length === 0) return null;
  return (
    <div className={cn("flex flex-col gap-3 sm:flex-row sm:flex-wrap", className)}>
      {actions.map(({ label, href }, i) => (
        <Button
          key={href + label}
          asChild
          size="xl"
          variant={i === 0 ? (onDark ? "accent" : "default") : "outline"}
          className={cn(i > 0 && onDark && "border-white/30 bg-white/5 text-white shadow-none hover:border-white/60 hover:bg-white/10 hover:text-white")}
        >
          <Link href={href}>{tr(label)}</Link>
        </Button>
      ))}
    </div>
  );
}

export function Section({ className, children, ...props }: React.ComponentProps<"section">) {
  return (
    <section className={cn("py-12 sm:py-16 lg:py-24", className)} {...props}>
      <Container>{children}</Container>
    </section>
  );
}

export function SectionHeading({ title, lead, className }: { title: string; lead?: string; className?: string }) {
  const tr = useT();
  return (
    <div className={cn("mb-10 max-w-2xl", className)}>
      <h2 className="font-heading text-3xl leading-tight font-bold tracking-[-0.02em] text-balance sm:text-4xl lg:text-5xl">{tr(title)}</h2>
      {lead && <p className="mt-4 text-lg leading-relaxed text-pretty text-muted-foreground">{tr(lead)}</p>}
    </div>
  );
}

export function FeatureGrid({ items, className }: { items: { title: string; description: string }[]; className?: string }) {
  const tr = useT();
  return (
    <ul className={cn("grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {items.map(({ title, description }) => (
        <li key={title} className="reveal rounded-3xl border bg-card p-6 sm:p-7 shadow-soft">
          <h3 className="font-heading text-xl font-semibold">{tr(title)}</h3>
          <p className="mt-2 leading-relaxed text-muted-foreground">{tr(description)}</p>
        </li>
      ))}
    </ul>
  );
}

export function Steps({ items }: { items: { title: string; description: string }[] }) {
  const tr = useT();
  return (
    <ol className={cn("grid grid-cols-1 gap-8 sm:grid-cols-2", items.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4")}>
      {items.map(({ title, description }, i) => (
        <li key={title} className="reveal">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-accent font-heading text-xl font-bold text-primary-900">
            {i + 1}
          </span>
          <h3 className="mt-5 font-heading text-xl font-semibold">{tr(title)}</h3>
          <p className="mt-1.5 text-muted-foreground">{tr(description)}</p>
        </li>
      ))}
    </ol>
  );
}

export function CheckList({ items, className }: { items: string[]; className?: string }) {
  const tr = useT();
  return (
    <ul className={cn("space-y-3", className)}>
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span aria-hidden className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary"><CheckIcon className="size-3" strokeWidth={3} /></span>
          <span>{tr(item)}</span>
        </li>
      ))}
    </ul>
  );
}

export function CtaBand({ title, lead, actions }: { title: string; lead: string; actions: Action[] }) {
  const tr = useT();
  return (
    <section className="p-2 sm:p-3">
      <div className="bg-stage relative isolate overflow-hidden rounded-[2rem] text-white lg:rounded-[2.5rem]">
        <Rings className="-bottom-32 -left-24 -z-10 w-[36rem] text-white/[0.05]" />
        <Container inset className="grid grid-cols-1 items-center gap-8 py-12 sm:py-20 md:grid-cols-[minmax(0,1fr)_auto]">
          <div className="max-w-2xl">
            <h2 className="font-heading text-4xl leading-[1.05] font-bold tracking-[-0.025em] text-balance sm:text-5xl">{tr(title)}</h2>
            <p className="mt-4 text-lg text-primary-100 sm:text-xl">{tr(lead)}</p>
            <Actions actions={actions} onDark className="mt-8" />
          </div>
          <Image src="/images/mascot.webp" alt="" width={700} height={700} className="w-52 max-md:hidden lg:w-72" />
        </Container>
      </div>
    </section>
  );
}
