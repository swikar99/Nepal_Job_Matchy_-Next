import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono, Mukta } from "next/font/google";
import { notFound } from "next/navigation";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { isLang, LANGS } from "@/i18n/config";
import { NepaliProvider } from "@/i18n/nepali-provider";
import { getT } from "@/i18n/server";
import { SITE } from "@/lib/site";
import "../globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const mukta = Mukta({ variable: "--font-mukta", weight: ["400", "500", "600", "700"], subsets: ["devanagari", "latin"], preload: false });

export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    metadataBase: new URL(SITE.url),
    title: { default: t("JOB MATCHY Nepal | Swipe, match and start working"), template: "%s | JOB MATCHY Nepal" },
    description: t("Find jobs across all 77 districts of Nepal. No CV needed: make a profile, match with employers and chat directly."),
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const page = (
    <>
      <TooltipProvider>{children}</TooltipProvider>
      <Toaster theme="light" />
    </>
  );
  return (
    <html lang={lang} className={`${geistSans.variable} ${geistMono.variable} ${bricolage.variable} ${mukta.variable} h-full antialiased ${lang === "ne" ? "nepali" : ""}`}>
      <body className="flex min-h-full flex-col">{lang === "ne" ? <NepaliProvider>{page}</NepaliProvider> : page}</body>
    </html>
  );
}
