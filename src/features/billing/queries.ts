import "server-only";
import { cacheLife } from "next/cache";
import { apiGet } from "@/lib/api/server";
import type { Plan } from "./types";

type ApiPlan = {
  id: number;
  name: string;
  package_type_code?: string;
  description: string;
  highlights?: string[];
  is_active: boolean;
  pricing_tiers: { id: number; duration_days: number; price: string; max_jobs: number; is_active: boolean }[];
};

/** Active plans, cheapest first. Returns null when the API can't be reached. */
export async function getPlans(): Promise<Plan[] | null> {
  "use cache";
  try {
    const data = await apiGet<{ results: ApiPlan[] }>("/api/packages/");
    cacheLife("minutes");
    return data.results
      .filter((p) => p.is_active)
      .map((p) => ({
        id: p.id,
        code: p.package_type_code ?? "",
        name: p.name,
        description: p.description,
        features: p.highlights ?? [],
        tiers: p.pricing_tiers
          .filter((t) => t.is_active)
          .map((t) => ({ id: t.id, days: t.duration_days, price: Number(t.price), maxJobs: t.max_jobs }))
          .sort((a, b) => a.days - b.days),
      }))
      // The free plan isn't offered for choosing.
      .filter((p) => p.tiers.length > 0 && p.code !== "free" && p.tiers.some((t) => t.price > 0))
      .sort((a, b) => a.tiers[0].price - b.tiers[0].price);
  } catch {
    cacheLife("seconds");
    return null;
  }
}
