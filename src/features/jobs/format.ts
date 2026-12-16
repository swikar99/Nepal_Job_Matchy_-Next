export const WORK_TYPES: Record<string, string> = {
  full_time: "Full-time",
  part_time: "Part-time",
  contract: "Contract",
  internship: "Internship",
  one_day: "One-day job",
};

export const WORK_STYLES: Record<string, string> = {
  onsite: "On-site",
  remote: "Remote",
  hybrid: "Hybrid",
};

export function tidyLocation(raw: string) {
  return raw
    .replace(/\s*,\s*/g, ", ")
    .trim()
    .replace(/(^|\s)([a-z])/g, (_, space: string, letter: string) => space + letter.toUpperCase());
}

const npr = (n: number) => `NPR ${n.toLocaleString("en-IN")}`;

/** Employers' own salary text wins over the numeric columns, which are often stale. */
export function formatSalary(text?: string | null, min?: number | null, max?: number | null) {
  const own = text?.trim();
  const bare = own?.match(/^(\d+)\s*(\+?)$/);
  if (bare) return npr(Number(bare[1])) + bare[2];
  if (own) return own;
  if (min && max && min !== max) return `${npr(min)} – ${max.toLocaleString("en-IN")}`;
  const single = max ?? min;
  return single ? npr(single) : "Negotiable";
}

const SHOWN_ABOVE = 25_000;

/** Salary as the public sees it: hidden unless it goes above NPR 25,000. "25000+" counts as above. Translate the result. */
export function publicSalary(salary: string) {
  const plain = salary.replace(/(\d),(?=\d)/g, "$1").trim();
  const highest = Math.max(0, ...(plain.match(/\d+/g) ?? []).map(Number));
  const openEnded = /\d\s*\+/.test(plain);
  if (highest < SHOWN_ABOVE || (highest === SHOWN_ABOVE && !openEnded)) return "Salary not disclosed";
  return salary;
}

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kathmandu",
});

export const formatDate = (iso: string) => dateFormat.format(new Date(iso));

export type TextBlock =
  | { kind: "heading" | "paragraph"; text: string }
  | { kind: "list"; items: string[] };

/** Turns the API's plain text into headings, paragraphs and lists. */
export function toBlocks(text: string): TextBlock[] {
  const blocks: TextBlock[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.replace(/ /g, " ").trim();
    if (!line) continue;
    const bullet = line.match(/^(?:(?:[•\-–*]|\d+[.)])\s*)+(.+)$/);
    const last = blocks.at(-1);
    if (bullet) {
      if (last?.kind === "list") last.items.push(bullet[1]);
      else blocks.push({ kind: "list", items: [bullet[1]] });
    } else {
      const heading = line.length < 60 && !/[.!?,;]$/.test(line);
      blocks.push({ kind: heading ? "heading" : "paragraph", text: line.replace(/:$/, "") });
    }
  }
  return blocks;
}

/** Requirements often repeat the description, so keep only lines that are new. */
export function withoutRepeats(text: string, seenIn: string) {
  const key = (s: string) => s.replace(/[\s •]+/g, " ").trim().toLowerCase();
  const seen = new Set(seenIn.split("\n").map(key));
  return text
    .split("\n")
    .filter((line) => key(line) && !seen.has(key(line)))
    .join("\n");
}
