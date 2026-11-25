import { Container } from "@/components/layout/container";
import { PageHero } from "@/components/marketing/sections";
import { useT } from "#i18n";

export type LegalSection = { title: string; body: (string | string[])[] };

const anchor = (i: number) => `section-${i + 1}`;

export function LegalPage({ title, intro, sections }: { title: string; intro: string[]; sections: LegalSection[] }) {
  const tr = useT();
  return (
    <>
      <PageHero title={tr(title)} />
      <Container className="grid grid-cols-1 gap-12 py-14 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <nav aria-label={tr("On this page")} className="hidden text-sm lg:sticky lg:top-24 lg:block lg:max-h-[calc(100dvh-8rem)] lg:self-start lg:overflow-y-auto">
          <ol lang="en" className="space-y-2">
            {sections.map((s, i) => (
              <li key={s.title}><a href={`#${anchor(i)}`} className="text-muted-foreground hover:text-primary">{s.title}</a></li>
            ))}
          </ol>
        </nav>
        <article className="max-w-2xl space-y-4 leading-relaxed">
          {tr.lang === "ne" && <p className="rounded-2xl bg-primary-50 px-5 py-4 font-semibold">{tr("This document is available in English only.")}</p>}
          <div lang="en" className="space-y-4">
          {intro.map((p) => <p key={p}>{p}</p>)}
          {sections.map((s, i) => (
            <section key={s.title} id={anchor(i)} className="scroll-mt-24 space-y-3 pt-6">
              <h2 className="font-heading text-xl font-bold">{s.title}</h2>
              {s.body.map((part, j) =>
                Array.isArray(part) ? (
                  <ul key={j} className="list-disc space-y-1.5 pl-5 marker:text-primary-400">
                    {part.map((li) => <li key={li}>{li}</li>)}
                  </ul>
                ) : (
                  <p key={j}>{part}</p>
                ),
              )}
            </section>
          ))}
          </div>
        </article>
      </Container>
    </>
  );
}
