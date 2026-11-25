import type { Lang } from "./config";

export type Dictionary = Record<string, string>;
type Value = string | number | null | undefined | false;

/** Finds text in the dictionary. English text is its own key, so anything missing stays in English. */
export type Translate = {
  (text: string, ...values: Value[]): string;
  (text: string | undefined, ...values: Value[]): string | undefined;
  lang: Lang;
};

const DIGITS = "०१२३४५६७८९";
const MONTHS: Record<string, string> = { Jan: "जनवरी", Feb: "फेब्रुअरी", Mar: "मार्च", Apr: "अप्रिल", May: "मे", Jun: "जुन", Jul: "जुलाई", Aug: "अगस्ट", Sep: "सेप्टेम्बर", Sept: "सेप्टेम्बर", Oct: "अक्टोबर", Nov: "नोभेम्बर", Dec: "डिसेम्बर" };
const DAYS: Record<string, string> = { Sun: "आइत", Mon: "सोम", Tue: "मङ्गल", Wed: "बुध", Thu: "बिहि", Fri: "शुक्र", Sat: "शनि" };
const digits = (text: string) => text.replace(/\d/g, (d) => DIGITS[Number(d)]);

const fill = (text: string, values: Value[]) => text.replace(/\{(\d)\}/g, (_, i: string) => { const v = values[Number(i)]; return v === null || v === undefined || v === false ? "" : String(v); });
const clean = (text: string) => text.replace(/\s+/g, " ").trim();

export function createTranslate(lang: Lang, dictionary: Dictionary): Translate {
  // Messages that arrive already filled in, such as form errors from the server.
  let patterns: { test: RegExp; to: string }[] | undefined;
  const byPattern = (text: string) => {
    patterns ??= Object.entries(dictionary)
      // Longest first, so "Last {0} days" wins over "{0} days".
      .sort(([a], [b]) => b.length - a.length)
      .filter(([key]) => /\{\d\}/.test(key) && key.replace(/\{\d\}/g, "").trim().length >= 3)
      .map(([key, to]) => ({ test: new RegExp(`^${key.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\{\d\}/g, "(.+?)")}$`), to: reorder(key, to) }));
    for (const { test, to } of patterns) {
      const found = text.match(test);
      if (found) return fill(to, found.slice(1).map(phrase));
    }
  };
  /** One phrase, or a list of them ("an uppercase letter, a number"). */
  const phrase = (text: string) => {
    const one = lookup(text);
    if (one !== text || !text.includes(", ")) return one;
    const parts = text.split(/, (?=[a-z\d])/);
    const known = parts.map((part) => dictionary[part] ?? dictionary[part.replace(/^./, (c) => c.toUpperCase())]);
    return known.every(Boolean) ? known.join(", ") : text;
  };
  function lookup(text: string): string {
    const key = clean(text);
    const found = dictionary[key];
    if (found !== undefined) return found;
    const date = key.match(/^(\d{1,2}) ([A-Z][a-z]{2,3}) (\d{4})$/);
    if (date && MONTHS[date[2]]) return `${digits(date[1])} ${MONTHS[date[2]]} ${digits(date[3])}`;
    const day = key.match(/^([A-Z][a-z]{2}),? (\d{1,2}) ([A-Z][a-z]{2,3})$/);
    if (day && DAYS[day[1]] && MONTHS[day[3]]) return `${DAYS[day[1]]}, ${digits(day[2])} ${MONTHS[day[3]]}`;
    const time = key.match(/^(\d{1,2}:\d{2})\s(am|pm)$/i);
    if (time) return `${digits(time[1])} ${time[2].toLowerCase() === "am" ? "बिहान" : "अपराह्न"}`;
    // Pieces joined for display, such as "Full-time · 2022 – now".
    if (key.includes(" · ")) return key.split(" · ").map(lookup).join(" · ");
    return byPattern(key) ?? text;
  }

  const translate = (text: string | undefined, ...values: Value[]) => {
    if (text === undefined || lang === "en") return text === undefined ? text : values.length ? fill(text, values) : text;
    const found = values.length ? dictionary[clean(text)] ?? text : lookup(text);
    if (!values.length) return found;
    return fill(found, values.map((value) => (typeof value === "string" ? phrase(value) : typeof value === "number" ? digits(String(value)) : value)));
  };
  return Object.assign(translate, { lang }) as Translate;
}

/** Numbers the translation's slots by their order in the English text. */
function reorder(key: string, to: string) {
  const order = [...key.matchAll(/\{(\d)\}/g)].map(([, n]) => n);
  return to.replace(/\{(\d)\}/g, (_, n: string) => `{${order.indexOf(n)}}`);
}
