import "server-only";
import { cache, use } from "react";
import { lang as rootLang } from "next/root-params";
import { isLang, type Lang } from "./config";
import { createTranslate, type Translate } from "./translate";

export const getLang = cache(async (): Promise<Lang> => {
  const value = await rootLang();
  return isLang(value) ? value : "en";
});

/** For async server components. */
export const getT = cache(async (): Promise<Translate> => {
  const lang = await getLang();
  return createTranslate(lang, lang === "ne" ? (await import("./ne.json")).default : {});
});

/** For ordinary server components. Client components get the version in client.tsx. */
export const useT = (): Translate => use(getT());
