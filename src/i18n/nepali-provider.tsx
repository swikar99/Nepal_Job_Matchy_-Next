"use client";

import { TranslateProvider } from "./client";
import ne from "./ne.json";
import { createTranslate } from "./translate";

const nepali = createTranslate("ne", ne);

/** Only Nepali pages load this, and the dictionary with it. */
export function NepaliProvider({ children }: { children: React.ReactNode }) {
  return <TranslateProvider value={nepali}>{children}</TranslateProvider>;
}
