const ALLOWED = new Set(["p", "br", "strong", "em", "u", "h3", "ul", "ol", "li"]);
const RENAME: Record<string, string> = { b: "strong", i: "em", div: "p", h1: "h3", h2: "h3", h4: "h3", h5: "h3", h6: "h3" };
/** Elements whose contents are never text to read. */
const DROP = /<(script|style|template|iframe|object|svg|math|head|title|noscript|textarea|select)\b[\s\S]*?(?:<\/\1\s*>|$)/gi;
const TOKEN = /<!--[\s\S]*?(?:-->|$)|<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b[^>]*>|[^<]+|</g;

/**
 * Rebuilds HTML from a short list of tags with no attributes. Anything else is
 * dropped or shown as text, so the result is safe to render.
 */
export function cleanHtml(html: string): string {
  let out = "";
  const open: string[] = [];
  for (const [token, slash, rawName] of html.replace(DROP, "").matchAll(TOKEN)) {
    if (!rawName) {
      // A comment, text, or a stray "<".
      if (!token.startsWith("<!--")) out += token.replace(/&nbsp;| /g, " ").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      continue;
    }
    const lower = rawName.toLowerCase();
    const name = RENAME[lower] ?? lower;
    if (!ALLOWED.has(name)) continue;
    if (name === "br") out += "<br>";
    else if (!slash) {
      open.push(name);
      out += `<${name}>`;
    } else if (open.includes(name)) {
      // Close whatever was left open inside it, too.
      let last: string | undefined;
      do {
        last = open.pop();
        out += `</${last}>`;
      } while (last !== name);
    }
  }
  while (open.length > 0) out += `</${open.pop()}>`;
  return out.replace(/<p>(\s|<br>)*<\/p>/g, "").trim();
}

const hasTags = (text: string) => /<(p|br|div|ul|ol|li|h[1-6]|strong|b|em|i|u|span)\b/i.test(text);
const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Stored text, plain or formatted, as safe HTML. */
export const toHtml = (stored: string) =>
  hasTags(stored) ? cleanHtml(stored) : stored.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean).map((part) => `<p>${escape(part).replace(/\n/g, "<br>")}</p>`).join("");

export const toText = (html: string) =>
  html.replace(/<br\s*\/?>|<\/(p|li|h\d|div)>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\n{2,}/g, "\n").trim();

/** Formatting worth showing as written. Older posts with headings for body text or nested lists are tidied from plain text instead. */
export const isTidy = (stored: string) => hasTags(stored) && !/<h[1-6]\b/i.test(stored.replace(/<h3\b[^>]*>[^<]{1,80}<\/h3>/gi, "")) && !/<li[^>]*>\s*<[ou]l/i.test(stored);
