import { findRefresh } from "./tokens";

const API_URL = process.env.API_URL ?? "https://employer.jobmatchynepal.com";

/** Swaps a refresh cookie for a new session token. Returns null when it can't. */
export async function refreshSession(pair: string): Promise<{ token: string; refresh: string } | null> {
  if (!/^[\w.-]+=[^;\r\n]+$/.test(pair)) return null;
  try {
    const csrf = await fetch(`${API_URL}/api/auth/csrf/`, { cache: "no-store", signal: AbortSignal.timeout(8_000) });
    const csrfToken = csrf.headers.getSetCookie().map((c) => c.match(/^csrftoken=([^;]+)/)?.[1]).find(Boolean) ?? "";
    const res = await fetch(`${API_URL}/api/auth/refresh/`, {
      method: "POST",
      cache: "no-store",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Referer: `${API_URL}/`,
        Cookie: `csrftoken=${csrfToken}; ${pair}`,
        "X-CSRFToken": csrfToken,
      },
      body: "{}",
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) return null;
    const data: { token?: unknown; access_token?: unknown; access?: unknown } = await res.json();
    const token = [data.token, data.access_token, data.access].find((v): v is string => typeof v === "string" && v !== "");
    return token ? { token, refresh: findRefresh(res.headers.getSetCookie()) ?? pair } : null;
  } catch {
    return null;
  }
}
