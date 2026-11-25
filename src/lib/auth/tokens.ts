/** Cookie rules shared by server actions and the proxy. */
const DAY = 60 * 60 * 24;

/** Seconds until a JWT expires, or null when the token isn't a readable JWT. */
export function secondsLeft(token: string) {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const { exp } = JSON.parse(atob(payload));
    return typeof exp === "number" ? Math.max(0, Math.floor(exp - Date.now() / 1000)) : null;
  } catch {
    return null;
  }
}

const base = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
} as const;

export const sessionCookie = (token: string) => ({ name: "session", value: token, ...base, maxAge: secondsLeft(token) ?? DAY });

/** `refresh` holds the API's own cookie as "name=value", so it can be sent back unchanged. */
export const refreshCookie = (pair: string) => ({ name: "refresh", value: pair, ...base, maxAge: secondsLeft(pair.slice(pair.indexOf("=") + 1)) ?? 7 * DAY });

export type Role = "jobseeker" | "employer";
export const isRole = (value: unknown): value is Role => value === "jobseeker" || value === "employer";

/** Which kind of account is signed in. It only steers navigation: the API decides what each account may do. */
export const roleCookie = (role: Role) => ({ name: "role", value: role, ...base, maxAge: 7 * DAY });

export const HOME: Record<Role, string> = { jobseeker: "/jobseeker/overview", employer: "/employer/overview" };
export const LOGIN: Record<Role, string> = { jobseeker: "/jobseeker-login", employer: "/login" };

/** The role a private address belongs to, if it belongs to one. */
export function roleOf(pathname: string): Role | null {
  if (/^\/(jobseeker|jobseeker-register)(\/|$)/.test(pathname)) return "jobseeker";
  if (/^\/(employer|employer-register|settings)(\/|$)/.test(pathname)) return "employer";
  return null;
}

/** Finds the API's refresh cookie among its Set-Cookie headers. */
export function findRefresh(setCookies: string[], fallback?: string) {
  const pair = setCookies.map((cookie) => cookie.split(";")[0].trim()).find((c) => /^[^=]*refresh[^=]*=./i.test(c));
  return pair ?? (fallback ? `refresh_token=${fallback}` : undefined);
}
