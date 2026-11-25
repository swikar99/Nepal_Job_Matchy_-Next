import { isRecord, readErrors } from "@/lib/api/errors";
import { API_URL } from "@/lib/api/server";
import { getToken } from "@/lib/auth/session";

const MAX_BYTES = 100 * 1024 * 1024;
const FAILED = "Your video wasn't uploaded. Try again in a minute.";
const fail = (message: string, status: number) => Response.json({ ok: false, message }, { status });

/** Streams a video resume straight through to the API, so it's never held in memory here. */
export async function POST(request: Request) {
  // Cookies are SameSite=Lax; this also refuses requests from other sites.
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) return fail("Not allowed.", 403);
  const token = await getToken();
  if (!token) return fail("Your session has ended. Log in again.", 401);
  const type = request.headers.get("content-type") ?? "";
  if (!type.startsWith("multipart/form-data") || !request.body) return fail("Choose a video.", 400);
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES) return fail("Choose a video under 100 MB.", 413);

  try {
    const csrf = await fetch(`${API_URL}/api/auth/csrf/`, { cache: "no-store", signal: AbortSignal.timeout(10_000) });
    const csrfToken = csrf.headers.getSetCookie().map((c) => c.match(/^csrftoken=([^;]+)/)?.[1]).find(Boolean) ?? "";
    const init: RequestInit & { duplex: "half" } = {
      method: "POST",
      duplex: "half",
      cache: "no-store",
      body: request.body,
      headers: {
        Accept: "application/json",
        "Content-Type": type,
        Authorization: token.split(".").length === 3 ? `Bearer ${token}` : `Token ${token}`,
        Referer: `${API_URL}/`,
        Cookie: `csrftoken=${csrfToken}`,
        "X-CSRFToken": csrfToken,
      },
    };
    const res = await fetch(`${API_URL}/api/profile/video-resume/`, init);
    const data: unknown = await res.json().catch(() => null);
    if (res.status === 401) return fail("Your session has ended. Log in again.", 401);
    if (!res.ok) {
      const { message, errors } = readErrors(res.status, data, FAILED, { title: "title", video_file: "video_file" });
      return fail(message ?? Object.values(errors ?? {})[0] ?? FAILED, 422);
    }
    const video = isRecord(data) && isRecord(data.video_resume) ? data.video_resume : data;
    return Response.json({ ok: true, id: isRecord(video) ? Number(video.id) : null });
  } catch (error) {
    console.error("video upload failed", error);
    return fail(FAILED, 502);
  }
}
