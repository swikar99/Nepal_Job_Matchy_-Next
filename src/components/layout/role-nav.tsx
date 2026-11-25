import Link from "next/link";
import { Suspense } from "react";
import { peekSession } from "@/lib/auth/session";
import { MAIN_NAV } from "@/lib/site";
import { NavLinks, NavList } from "./nav-links";
import { useT } from "#i18n";

type Item = { label: string; href: string };
const isJobs = (href: string) => href === "/jobs" || href.startsWith("/jobs/");

/** Employers don't get links to the job pages. */
async function linksFor<T extends Item>(links: readonly T[]) {
  return (await peekSession()) === "employer" ? links.filter(({ href }) => !isJobs(href)) : links;
}

async function MainLinks() {
  return <NavLinks links={await linksFor(MAIN_NAV)} />;
}
export const MainNav = () => <Suspense fallback={<NavList links={MAIN_NAV} />}><MainLinks /></Suspense>;

const MENU: Item[] = [...MAIN_NAV, { label: "FAQs", href: "/faq" }, { label: "Contact", href: "/contact" }];

const MenuList = ({ links }: { links: readonly Item[] }) => {
  const tr = useT();
  return links.map(({ label, href }) => (
    <Link key={href} href={href} className="border-b py-3.5 font-heading text-xl font-semibold tracking-[0.02em] uppercase">{tr(label)}</Link>
  ));
};
async function MenuLinks() {
  return <MenuList links={await linksFor(MENU)} />;
}
export const MobileLinks = () => <Suspense fallback={<MenuList links={MENU} />}><MenuLinks /></Suspense>;

const FooterList = ({ links, className }: { links: readonly Item[]; className: string }) => {
  const tr = useT();
  return links.map(({ label, href }) => <li key={href}><Link href={href} className={className}>{tr(label)}</Link></li>);
};
async function RoleFooterList(props: { links: readonly Item[]; className: string }) {
  return <FooterList {...props} links={await linksFor(props.links)} />;
}
export const FooterLinks = (props: { links: readonly Item[]; className: string }) =>
  props.links.some(({ href }) => isJobs(href)) ? <Suspense fallback={<FooterList {...props} />}><RoleFooterList {...props} /></Suspense> : <FooterList {...props} />;
