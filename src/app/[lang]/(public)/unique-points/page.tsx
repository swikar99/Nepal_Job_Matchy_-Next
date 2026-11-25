import type { Metadata } from "next";
import { CONTENT } from "@/features/marketing/unique-points/content";
import { UniquePoints } from "@/features/marketing/unique-points/unique-points-page";
import { getLang } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return { ...CONTENT[lang].meta, alternates: { canonical: lang === "ne" ? "/ne/unique-points" : "/unique-points", languages: { en: "/unique-points", ne: "/ne/unique-points" } } };
}

export default async function UniquePointsPage() {
  return <UniquePoints lang={await getLang()} />;
}
