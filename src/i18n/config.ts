export const LANGS = ["en", "ne"] as const;
export type Lang = (typeof LANGS)[number];
export const LANG_COOKIE = "lang";
export const LANG_NAMES: Record<Lang, string> = { en: "English", ne: "नेपाली" };

export const isLang = (value: unknown): value is Lang => value === "en" || value === "ne";

/** The path without its language, which addresses usually leave out. */
export const stripLang = (pathname: string) => pathname.replace(/^\/(en|ne)(?=\/|$)/, "") || "/";
