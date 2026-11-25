import type { Metadata, Viewport } from "next";
import { Inter, Mukta } from "next/font/google";
import { notFound } from "next/navigation";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { isLang, LANGS } from "@/i18n/config";
import { NepaliProvider } from "@/i18n/nepali-provider";
import { getT } from "@/i18n/server";
import { SITE } from "@/lib/site";
import "../globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const mukta = Mukta({ variable: "--font-mukta", weight: ["400", "500", "600", "700"], subsets: ["devanagari", "latin"], preload: false });

// "cover" lets fixed bars measure the phone's safe areas.
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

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
      {/* On phones, above the dashboard's bottom bar. */}
      <Toaster theme="light" mobileOffset={{ bottom: "calc(5.5rem + env(safe-area-inset-bottom))" }} />
    </>
  );
  // Browser extensions add attributes to these two tags before React starts. Only the tags themselves are exempt.
  return (
    <html lang={lang} suppressHydrationWarning className={`${inter.variable} ${mukta.variable} h-full antialiased ${lang === "ne" ? "nepali" : ""}`}>
      <body suppressHydrationWarning className="flex min-h-full flex-col">{lang === "ne" ? <NepaliProvider>{page}</NepaliProvider> : page}</body>
    </html>
  );
}
