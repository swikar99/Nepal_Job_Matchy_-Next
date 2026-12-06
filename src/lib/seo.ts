import type { Lang } from "@/i18n/config";
import { SITE } from "@/lib/site";

export function localizedUrls(path: string) {
  const en = new URL(path, SITE.url).href;
  const ne = new URL(path === "/" ? "/ne" : `/ne${path}`, SITE.url).href;
  return { en, ne, "x-default": en };
}

export function publicPageMetadata(
  path: string,
  lang: Lang,
  title: string,
  description: string,
  image?: string | null,
) {
  const languages = localizedUrls(path);
  const canonical = languages[lang];
  const locale = lang === "ne" ? "ne_NP" : "en_NP";
  const images = image
    ? [image]
    : [{ url: "/images/logo.webp", width: 473, height: 173, alt: SITE.name }];

  return {
    alternates: { canonical, languages },
    openGraph: {
      type: "website" as const,
      url: canonical,
      siteName: SITE.name,
      locale,
      alternateLocale: lang === "ne" ? "en_NP" : "ne_NP",
      title,
      description,
      images,
    },
    twitter: {
      card: image ? "summary_large_image" as const : "summary" as const,
      title,
      description,
      images,
    },
  };
}
