/**
 * Opens every page at every screen size and reports layout problems.
 *
 *   npm run build
 *   npm run responsive:serve                 (in another terminal)
 *   npm run responsive:check                 (all pages)
 *   npm run responsive:check -- --only=/jobs (pages whose address contains /jobs)
 *   npm run responsive:check -- --lang=ne    (Nepali)
 *   npm run responsive:check -- --widths=344,600 (other widths)
 *   add --no-shots to skip screenshots
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium, type BrowserContext, type Page } from "playwright";

type Role = "public" | "seeker" | "employer";
/** `path` may hold {slug}, which becomes a real public job with a long title. */
type Route = { path: string; role: Role; name?: string };

const on = (role: Role, ...paths: string[]): Route[] => paths.map((path) => ({ path, role }));

const ROUTES: Route[] = [
  ...on("public", "/", "/jobs", "/jobs?q=manager", "/jobs?q=zzzznothing", "/jobs/{slug}", "/jobs/no-such-job-here", "/about", "/contact", "/faq", "/pricing", "/privacy", "/terms", "/unique-points", "/no-internet", "/track/click/1"),
  ...on("public", "/services", "/services/communication", "/services/hr-consulting", "/services/outsourcing", "/services/recruitment-tools", "/services/vacancy-announcement", "/services/video-resume"),
  ...on("public", "/login", "/jobseeker-login", "/employer-register", "/jobseeker-register", "/forgot-password", "/reset-password-otp", "/this-page-does-not-exist"),
  ...on("seeker", "/jobseeker/overview", "/jobseeker/jobs", "/jobseeker/jobs/test-job-1", "/jobseeker/matches", "/jobseeker/applications", "/jobseeker/saved-jobs", "/jobseeker/chat", "/jobseeker/chat?room=1", "/jobseeker/notifications", "/jobseeker/profile", "/jobseeker/profile/edit", "/jobseeker/refer-and-earn", "/jobseeker/settings", "/jobseeker-register/profile", "/set-password", "/pricing?signed-in=1"),
  ...on("employer", "/employer/overview", "/employer/jobs", "/employer/jobs/new", "/employer/job/test-job-1", "/employer/job/test-job-1/edit", "/employer/job/test-job-1/candidates", "/employer/candidates", "/employer/saved", "/employer/hires", "/employer/rejections", "/employer/chat", "/employer/chat?room=1", "/employer/notifications", "/employer/packages", "/employer/payment", "/employer/payment?plan={plan}&tier={tier}", "/employer/profile", "/employer/profile/edit", "/employer/referrals", "/employer/support", "/settings/billing", "/settings/company", "/settings/notifications", "/settings/profile", "/settings/security", "/employer-register/profile"),
];

const SIZES: [number, number][] = [[320, 568], [360, 800], [390, 844], [414, 896], [768, 1024], [820, 1180], [1024, 768], [1280, 720], [1440, 900], [1920, 1080]];

const arg = (name: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split("=").slice(1).join("=");
const BASE = arg("base") ?? "http://localhost:3100";
const LANG = arg("lang") ?? "en";
const ONLY = arg("only")?.split(",");
const SHOTS = !process.argv.includes("--no-shots");
const OUT = arg("out") ?? (LANG === "en" ? "responsive-report" : `responsive-report/${LANG}`);
const API = process.env.API_URL ?? "https://employer.jobmatchynepal.com";

const wanted = arg("widths")?.split(",").map(Number);
const VIEWPORTS: [number, number][] = wanted ? wanted.map((w) => [w, w < 768 ? 800 : 900]) : SIZES;

type Finding = { kind: "overflow" | "outside" | "clipped" | "tap" | "zoom" | "overlap"; what: string };
type Result = { route: Route; url: string; width: number; height: number; findings: Finding[]; error?: string };

/** Runs inside the page. */
function inspect(phone: boolean): Finding[] {
  const found: Finding[] = [];
  const vw = document.documentElement.clientWidth;
  const name = (el: Element) => {
    const cls = typeof el.className === "string" ? el.className.split(/\s+/).filter((c) => c && !c.includes(":")).slice(0, 4).join(".") : "";
    const text = (el.getAttribute("aria-label") ?? el.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 36);
    return `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}${cls ? `.${cls}` : ""}${text ? ` "${text}"` : ""}`;
  };
  const shown = (el: Element) => {
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1 && (el as HTMLElement).checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
  };
  /** The nearest ancestor that hides or scrolls what sticks out sideways. */
  const clipper = (el: Element) => {
    let fixed = getComputedStyle(el).position === "fixed";
    for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement && !fixed; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.overflowX !== "visible") return { box: p, scrolls: s.overflowX === "auto" || s.overflowX === "scroll" };
      fixed = s.position === "fixed";
    }
    return null;
  };
  const all = [...document.body.querySelectorAll("*")].filter((el) => !el.closest("svg svg, nextjs-portal, script, style, .sr-only:not(input)") && shown(el));

  if (document.documentElement.scrollWidth > vw) found.push({ kind: "overflow", what: `page is ${document.documentElement.scrollWidth}px wide` });

  for (const el of all) {
    const r = el.getBoundingClientRect();
    const decorative = el.closest("[aria-hidden=true], svg");
    const clip = clipper(el);
    if ((r.right > vw + 1 || r.left < -1) && !clip) found.push({ kind: document.documentElement.scrollWidth > vw ? "overflow" : "outside", what: `${name(el)} spans ${Math.round(r.left)} to ${Math.round(r.right)}` });

    const ownText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim());
    if (ownText && !decorative) {
      const s = getComputedStyle(el);
      const clamps = s.textOverflow === "ellipsis" || s.webkitLineClamp !== "none";
      if (el.scrollWidth > el.clientWidth + 1 && s.overflowX === "hidden" && !clamps && !/inline/.test(s.display)) found.push({ kind: "clipped", what: `${name(el)} text is wider than its box` });
      if (clip && !clip.scrolls && !clamps) {
        const c = clip.box.getBoundingClientRect();
        const cs = getComputedStyle(clip.box);
        if ((r.right > c.right + 1 || r.left < c.left - 1) && cs.textOverflow !== "ellipsis") found.push({ kind: "clipped", what: `${name(el)} is cut off by ${name(clip.box).split(' "')[0]}` });
      }
      // Text spilling out of its own box, over whatever sits beside it.
      if (s.overflowX === "visible" && !/inline/.test(s.display) && el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 0) found.push({ kind: "clipped", what: `${name(el)} text spills out by ${el.scrollWidth - el.clientWidth}px` });
    }
  }

  // A top bar too wide for its row can stay on screen and still stick out of the page.
  for (const row of document.querySelectorAll("header > div")) {
    const edge = row.getBoundingClientRect().right;
    for (const child of row.children) if (shown(child) && child.getBoundingClientRect().right > edge + 1) found.push({ kind: "outside", what: `${name(child)} sticks out of the header by ${Math.round(child.getBoundingClientRect().right - edge)}px` });
  }

  // Controls drawn on top of one another.
  const controls = all.filter((el) => el.matches("a[href], button, summary, input, select, textarea, [role=button], [role=combobox]") && !el.closest("[aria-hidden=true]"));
  const boxed = controls.filter((el) => !/inline$/.test(getComputedStyle(el).display) && getComputedStyle(el, "::after").position !== "absolute");
  for (let i = 0; i < boxed.length; i++) {
    for (let j = i + 1; j < boxed.length; j++) {
      const [a, b] = [boxed[i], boxed[j]];
      if (a.contains(b) || b.contains(a)) continue;
      const layered = (el: Element) => { for (let p: Element | null = el; p; p = p.parentElement) if (/fixed|sticky/.test(getComputedStyle(p).position)) return true; return false; };
      if (layered(a) || layered(b)) continue;
      const [x, y] = [a.getBoundingClientRect(), b.getBoundingClientRect()];
      const w = Math.min(x.right, y.right) - Math.max(x.left, y.left);
      const h = Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top);
      if (w > 6 && h > 6 && ![a, b].some((el) => /absolute/.test(getComputedStyle(el).position) || el.closest(".absolute"))) found.push({ kind: "overlap", what: `${name(a)} overlaps ${name(b)}` });
    }
  }

  if (phone) {
    for (const el of controls) {
      if (el.matches("input[type=hidden], input[type=file], :disabled")) continue;
      // Google draws its own button, which is 40px at most.
      if (el.closest("[class*=nsm7Bb]")) continue;
      const s = getComputedStyle(el);
      // Links inside a sentence are exempt.
      if (el.tagName === "A" && s.display === "inline" && el.parentElement && (el.parentElement.textContent ?? "").trim().length > (el.textContent ?? "").trim().length + 3 && !el.parentElement.matches("ul, ol, nav")) continue;
      const boxes = [el.getBoundingClientRect()];
      const label = el.closest("label") ?? (el.id ? document.querySelector(`label[for="${CSS.escape(el.id)}"]`) : null);
      if (label && el.matches("input, [role=checkbox], [role=radio], [role=switch]")) boxes.push(label.getBoundingClientRect());
      let width = Math.max(...boxes.map((b) => b.width));
      let height = Math.max(...boxes.map((b) => b.height));
      for (const part of ["::before", "::after"]) {
        const p = getComputedStyle(el, part);
        if (p.content !== "none" && p.position === "absolute") {
          width = Math.max(width, parseFloat(p.width) || 0);
          height = Math.max(height, parseFloat(p.height) || 0);
        }
      }
      if (width < 43.5 || height < 43.5) found.push({ kind: "tap", what: `${name(el)} is ${Math.round(width)}x${Math.round(height)}` });
      if (el.matches("input:not([type=checkbox], [type=radio], [type=range], [type=file]), textarea, select, [contenteditable=true]") && parseFloat(s.fontSize) < 16) found.push({ kind: "zoom", what: `${name(el)} text is ${s.fontSize}, so iPhones zoom in` });
    }
  }
  return found.filter((f, i) => found.findIndex((g) => g.kind === f.kind && g.what === f.what) === i);
}

async function settle(page: Page) {
  // Loads lazy photos, then goes back to the top.
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 700) {
      window.scrollTo(0, y);
      await new Promise((done) => setTimeout(done, 30));
    }
    window.scrollTo(0, 0);
    await new Promise((done) => setTimeout(done, 120));
  });
}

const slugOf = (route: Route) => (route.path === "/" ? "home" : route.path.replace(/^\//, "").replace(/[{}]/g, "").replace(/[/?&=]+/g, "_"));

async function fill(path: string) {
  let out = path;
  if (path.includes("{slug}")) {
    const data = await (await fetch(`${API}/api/jobs/?page_size=100`)).json();
    const jobs: { slug: string; title: string }[] = data.results ?? data;
    out = out.replace("{slug}", jobs.sort((a, b) => b.title.length - a.title.length)[0].slug);
  }
  if (path.includes("{plan}")) {
    const data = await (await fetch(`${API}/api/packages/`)).json();
    const plan = data.results.find((p: { is_active: boolean; package_type_code?: string; pricing_tiers: { is_active: boolean; price: string }[] }) => p.is_active && p.package_type_code !== "free" && p.pricing_tiers.some((t) => t.is_active && Number(t.price) > 0));
    out = out.replace("{plan}", plan.id).replace("{tier}", plan.pricing_tiers.find((t: { is_active: boolean }) => t.is_active).id);
  }
  return out;
}

async function check(context: BrowserContext, route: Route): Promise<Result[]> {
  const results: Result[] = [];
  const page = await context.newPage();
  const url = await fill(route.path);
  const dir = `${OUT}/${slugOf(route)}`;
  if (SHOTS) mkdirSync(dir, { recursive: true });
  let error: string | undefined;
  page.on("pageerror", (e) => { error = `script error: ${e.message.slice(0, 160)}`; });
  for (const [i, [width, height]] of VIEWPORTS.entries()) {
    let findings: Finding[] = [];
    try {
      await page.setViewportSize({ width, height });
      if (i === 0 || width === 1024 || wanted) {
        await page.goto(BASE + url, { waitUntil: "load", timeout: 45_000 });
        await page.waitForTimeout(900);
        const at = new URL(page.url());
        if (route.role !== "public" && /login/.test(at.pathname)) error = `sent to ${at.pathname}`;
      }
      await settle(page);
      findings = await page.evaluate(inspect, width < 768);
      if (SHOTS) await page.screenshot({ path: `${dir}/${width}.png`, fullPage: true });
    } catch (e) {
      error = String(e).split("\n")[0].slice(0, 200);
    }
    results.push({ route, url, width, height, findings, error });
  }
  await page.close();
  return results;
}

function report(results: Result[]) {
  const kinds = ["overflow", "outside", "clipped", "overlap", "tap", "zoom"] as const;
  const count = (list: Result[], kind: string) => list.reduce((n, r) => n + r.findings.filter((f) => f.kind === kind).length, 0);
  const routes = [...new Set(results.map((r) => r.route))];
  const lines = ["# Responsive check", "", `${routes.length} pages, ${VIEWPORTS.length} screen sizes, language: ${LANG}.`, "",
    "overflow = page scrolls sideways; outside = past the screen edge; clipped = text cut off or spilling; overlap = controls on top of each other; tap = smaller than 44px on phones; zoom = input text under 16px on phones.", "",
    `| Page | Role | ${kinds.join(" | ")} | Problem loading |`, `|---|---|${kinds.map(() => "---").join("|")}|---|`];
  for (const route of routes) {
    const own = results.filter((r) => r.route === route);
    lines.push(`| ${route.path} | ${route.role} | ${kinds.map((k) => count(own, k) || "").join(" | ")} | ${[...new Set(own.map((r) => r.error).filter(Boolean))].join("; ")} |`);
  }
  lines.push(`| **Total** | | ${kinds.map((k) => `**${count(results, k)}**`).join(" | ")} | |`, "", "## Details", "");
  for (const route of routes) {
    const merged = new Map<string, number[]>();
    for (const r of results) if (r.route === route) for (const f of r.findings) merged.set(`${f.kind}: ${f.what}`, [...(merged.get(`${f.kind}: ${f.what}`) ?? []), r.width]);
    if (merged.size) lines.push(`### ${route.path}`, "", ...[...merged].slice(0, 60).map(([what, widths]) => `- ${what} (${[...new Set(widths)].join(", ")})`), "");
  }
  return lines.join("\n");
}

const picked = ROUTES.filter((r) => !ONLY || ONLY.some((o) => (o.startsWith("=") ? r.path === o.slice(1) : r.path.includes(o))));
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const contextFor = async (role: Role) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const cookie = (name: string, value: string) => ({ name, value, url: BASE });
  await context.addCookies([cookie("lang", LANG), ...(role === "public" ? [] : [cookie("session", `mock-${role}`), cookie("role", role === "seeker" ? "jobseeker" : "employer")])]);
  return context;
};
const contexts = { public: await contextFor("public"), seeker: await contextFor("seeker"), employer: await contextFor("employer") };
const queue = [...picked];
const results: Result[] = [];
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let route = queue.shift(); route; route = queue.shift()) {
    const own = await check(contexts[route.role], route);
    results.push(...own);
    console.log(`${own.some((r) => r.findings.length || r.error) ? "x" : "ok"} ${route.path}${own[0].error ? ` (${own[0].error})` : ""}`);
  }
}));
await browser.close();
results.sort((a, b) => ROUTES.indexOf(a.route) - ROUTES.indexOf(b.route) || a.width - b.width);
const text = report(results);
writeFileSync(`${OUT}/${ONLY ? "summary-partial" : "summary"}.md`, text);
console.log(text.split("\n").find((l) => l.includes("**Total**")));
