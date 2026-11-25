import "server-only";
import { cacheLife } from "next/cache";
import { apiGet } from "@/lib/api/server";
import type { Option } from "./types";

type Page = { next: string | null; results: Option[] };

/** Public option lists from the API, de-duplicated by name. Returns [] when unavailable. */
async function list(path: string): Promise<Option[]> {
  "use cache";
  try {
    const all: Option[] = [];
    const separator = path.includes("?") ? "&" : "?";
    for (let page = 1; page <= 10; page++) {
      const data = await apiGet<Page | Option[]>(`${path}${separator}page_size=100&page=${page}`);
      all.push(...(Array.isArray(data) ? data : data.results));
      if (Array.isArray(data) || !data.next) break;
    }
    cacheLife("hours");
    const seen = new Set<string>();
    return all
      .map(({ id, name }) => ({ id, name: name.trim() }))
      .filter(({ name }) => {
        const key = name.toLowerCase();
        if (!name || seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  } catch {
    cacheLife("seconds");
    return [];
  }
}

export const getIndustries = () => list("/api/industries/");
export const getProvinces = () => list("/api/locations/provinces/");
export const getDistricts = (province: number) => list(`/api/locations/districts/?province=${province}`);
export const getMunicipalities = (district: number) => list(`/api/locations/municipalities/?district=${district}`);

const search = async (path: string, q: string) => (await list(`${path}?search=${encodeURIComponent(q)}`)).slice(0, 8);
export const searchSkills = (q: string) => search("/api/skills/", q);
export const searchPositions = (q: string) => search("/api/job-positions/", q);
