import { cacheLife } from "next/cache";
import { FOOTER_NAV, SITE, SOCIALS } from "@/lib/site";
import { Container } from "./container";
import { FooterLinks } from "./role-nav";
import { useT } from "#i18n";
import { getT } from "@/i18n/server";

async function Copyright() {
  "use cache";
  const tr = await getT();
  cacheLife("days");
  return <p>{tr("© {0} {1} All rights reserved.", new Date().getFullYear(), SITE.company)}</p>;
}

const link = "text-primary-100 transition-colors hover:text-white";

export function SiteFooter() {
  const tr = useT();
  return (
    <footer className="bg-primary-900 text-sm text-primary-100">
      <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.3fr]">
        <div className="max-w-sm space-y-4">
          <p className="font-heading text-xl font-bold text-white">{tr("JOB MATCHY Nepal")}</p>
          <p>{tr("Connecting job seekers and employers across all 77 districts of Nepal.")}</p>
          <p className="text-primary-200">
            {tr("Operated by {0} in cooperation with JOB MATCHY Japan (OUR WORKS CO., LTD.)", SITE.company)}
          </p>
          <ul className="flex flex-wrap gap-x-4 gap-y-2">
            {SOCIALS.map(({ label, href }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer" className={link}>{tr(label)}</a>
              </li>
            ))}
          </ul>
        </div>
        {FOOTER_NAV.map(({ title, links }) => (
          <nav key={title} aria-label={tr(title)}>
            <h2 className="mb-4 font-heading text-base font-semibold text-white">{tr(title)}</h2>
            <ul className="space-y-2.5">
              <FooterLinks links={links} className={link} />
            </ul>
          </nav>
        ))}
        <div>
          <h2 className="mb-4 font-heading text-base font-semibold text-white">{tr("Get in touch")}</h2>
          <ul className="space-y-2.5">
            <li>{tr(SITE.address)}</li>
            <li><a href={`mailto:${SITE.email}`} className={link}>{SITE.email}</a></li>
            {SITE.phones.map(({ label, href }) => (
              <li key={href}><a href={href} className={link}>{tr(label)}</a></li>
            ))}
            <li>{tr(SITE.hours)}</li>
            <li>
              <a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer" className={link}>{tr("Chat on WhatsApp")}</a>
            </li>
          </ul>
        </div>
      </Container>
      <div className="border-t border-white/10">
        <Container className="py-6 text-primary-200"><Copyright /></Container>
      </div>
    </footer>
  );
}
