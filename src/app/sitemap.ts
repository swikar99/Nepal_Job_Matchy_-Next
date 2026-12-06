import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { JOB_LOCATIONS } from "@/features/jobs/locations";
import { getJobs } from "@/features/jobs/queries";
import { LANGS } from "@/i18n/config";
import { localizedUrls } from "@/lib/seo";

type PageDetails = Pick<MetadataRoute.Sitemap[number], "lastModified" | "changeFrequency" | "priority">;

const siteUpdated = "2026-10-01";
const jobPagesUpdated = "2026-10-26";

const publicPages: [path: string, details: PageDetails][] = [
  ["/", { lastModified: siteUpdated, changeFrequency: "daily", priority: 1 }],
  ["/jobs", { lastModified: jobPagesUpdated, changeFrequency: "daily", priority: 0.9 }],
  ...["/about", "/services", "/pricing"].map((path): [string, PageDetails] => [
    path, { lastModified: siteUpdated, changeFrequency: "monthly", priority: 0.8 },
  ]),
  ...[
    "/services/video-resume", "/services/recruitment-tools", "/services/vacancy-announcement",
    "/services/hr-consulting", "/services/outsourcing", "/services/communication",
    "/unique-points", "/contact", "/faq",
  ].map((path): [string, PageDetails] => [
    path, { lastModified: siteUpdated, changeFrequency: "monthly", priority: 0.7 },
  ]),
  ...["/terms", "/privacy"].map((path): [string, PageDetails] => [
    path, { lastModified: siteUpdated, changeFrequency: "yearly", priority: 0.4 },
  ]),
];

const locationPriorities: Record<string, number> = { nepal: 0.95, kathmandu: 0.95, pokhara: 0.9 };

const suppliedListingDates = new Map([
  ["customer-support-daraz", "2026-09-06"],
  ["devops-engineer-f1soft", "2026-09-06"],
  ["ecommerce-operations-manager", "2026-09-06"],
  ["bank-teller-hbl", "2026-09-06"],
]);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const jobs = await getJobs();
  const pages = new Map(publicPages);

  for (const slug of Object.keys(JOB_LOCATIONS)) {
    pages.set(`/jobs/${slug}`, {
      lastModified: jobPagesUpdated,
      changeFrequency: "daily",
      priority: locationPriorities[slug] ?? 0.85,
    });
  }

  for (const { slug } of jobs ?? []) {
    const path = `/jobs/${encodeURIComponent(slug)}`;
    if (pages.has(path)) continue;
    pages.set(path, {
      lastModified: suppliedListingDates.get(slug),
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  return [...pages].flatMap(([path, details]) => {
    const languages = localizedUrls(path);
    return LANGS.map((lang) => ({ ...details, url: languages[lang], alternates: { languages } }));
  });
}
