import "server-only";

export const API_URL = process.env.API_URL ?? "https://employer.jobmatchynepal.com";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    path: string,
  ) {
    super(`API ${status} for ${path}`);
  }
}

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new ApiError(res.status, path);
  return res.json();
}

type SendOptions = { method?: "POST" | "PATCH" | "DELETE"; token?: string; timeout?: number };

const authHeader = (token: string) => (token.split(".").length === 3 ? `Bearer ${token}` : `Token ${token}`);

/** An uploaded file's full address, or null when it isn't on the API's own media path. */
export function mediaUrl(value: unknown): string | null {
  if (typeof value !== "string" || !value) return null;
  try {
    const url = new URL(value, API_URL);
    return url.origin === new URL(API_URL).origin && url.pathname.startsWith("/media/") ? url.href : null;
  } catch {
    return null;
  }
}

/** Reads a private endpoint. Returns the body for any status. */
export async function apiGetPrivate(path: string, token: string) {
  const res = await fetch(`${API_URL}${path}`, {
    cache: "no-store",
    headers: { Accept: "application/json", Authorization: authHeader(token) },
    signal: AbortSignal.timeout(10_000),
  });
  const data: unknown = await res.json().catch(() => null);
  return { status: res.status, data };
}

export const apiPost = (path: string, body: unknown, timeout?: number) => apiSend(path, body, { timeout });

/** Sends JSON or a form with Django's CSRF cookie and header. Returns the body for any status. */
export async function apiSend(path: string, body: unknown, { method = "POST", token: session, timeout = 15_000 }: SendOptions = {}) {
  const csrf = await fetch(`${API_URL}/api/auth/csrf/`, {
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  const token = csrf.headers
    .getSetCookie()
    .map((cookie) => cookie.match(/^csrftoken=([^;]+)/)?.[1])
    .find(Boolean);

  const res = await fetch(`${API_URL}${path}`, {
    method,
    cache: "no-store",
    headers: {
      Accept: "application/json",
      ...(!(body instanceof FormData) && { "Content-Type": "application/json" }),
      ...(session && { Authorization: authHeader(session) }),
      Referer: `${API_URL}/`,
      ...(token ? { Cookie: `csrftoken=${token}`, "X-CSRFToken": token } : {}),
    },
    body: body instanceof FormData ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(timeout),
  });
  const data: unknown = await res.json().catch(() => null);
  return { status: res.status, data, setCookies: res.headers.getSetCookie() };
}
