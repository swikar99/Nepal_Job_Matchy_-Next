import type { Metadata } from "next";
import { CONTENT } from "@/features/marketing/unique-points/content";
import { UniquePoints } from "@/features/marketing/unique-points/unique-points-page";
import { getLang } from "@/i18n/server";
import { publicPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const { title, description } = CONTENT[lang].meta;
  return { title, description, ...publicPageMetadata("/unique-points", lang, title, description) };
}

export default async function UniquePointsPage() {
  return <UniquePoints lang={await getLang()} />;
}
