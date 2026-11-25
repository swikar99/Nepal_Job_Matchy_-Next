import { getDistricts, getMunicipalities, searchPositions, searchSkills } from "@/features/profile/lookups";
import type { Option } from "@/features/profile/types";

const BY_PARENT: Record<string, (id: number) => Promise<Option[]>> = { districts: getDistricts, municipalities: getMunicipalities };
const BY_TEXT: Record<string, (q: string) => Promise<Option[]>> = { skills: searchSkills, positions: searchPositions };

export async function GET(request: Request, { params }: RouteContext<"/api/lookups/[kind]">) {
  const { kind } = await params;
  const query = new URL(request.url).searchParams;

  if (Object.hasOwn(BY_PARENT, kind)) {
    const id = Number(query.get("parent"));
    if (!Number.isSafeInteger(id) || id < 1) return Response.json([], { status: 400 });
    return Response.json(await BY_PARENT[kind](id));
  }
  if (Object.hasOwn(BY_TEXT, kind)) {
    const q = (query.get("q") ?? "").trim().toLowerCase();
    if (q.length < 2 || q.length > 50) return Response.json([]);
    return Response.json(await BY_TEXT[kind](q));
  }
  return Response.json([], { status: 404 });
}
