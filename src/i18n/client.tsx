"use client";

import { createContext, useContext } from "react";
import { createTranslate, type Translate } from "./translate";

const english = createTranslate("en", {});
const Context = createContext<Translate>(english);

export const useT = () => useContext(Context);

export function TranslateProvider({ value, children }: { value: Translate; children: React.ReactNode }) {
  return <Context value={value}>{children}</Context>;
}
