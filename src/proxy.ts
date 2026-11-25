import { NextResponse, type NextRequest } from "next/server";
import { isLang, LANG_COOKIE, stripLang } from "@/i18n/config";
import { refreshSession } from "@/lib/auth/refresh";
import { HOME, isRole, LOGIN, refreshCookie, roleOf, sessionCookie } from "@/lib/auth/tokens";

const PRIVATE = /^\/(employer|jobseeker|settings|set-password)(\/|$)|^\/(jobseeker|employer)-register\/profile$|^\/api\/private\//;

/**
 * Picks the language, renews expired sessions, keeps each role in its own
 * area, and sends signed-out visitors to log in. It doesn't prove who someone
 * is: pages and actions ask the API, which checks the token.
 *
 * Addresses have no language in them: the cookie decides. `/ne/...` also works,
 * so Nepali pages can be shared and found by search engines.
 */
export async function proxy(request: NextRequest) {
  const { pathname: raw, search } = request.nextUrl;
  const isApi = raw.startsWith("/api/");
  const pathname = stripLang(raw);
  const inPath = raw === pathname ? null : raw.split("/")[1];
  const saved = request.cookies.get(LANG_COOKIE)?.value;
  const lang = isLang(inPath) ? inPath : isLang(saved) ? saved : "en";

  /** Serves the page in the chosen language, keeping the visible address. */
  const serve = () => {
    const headers = request.headers;
    if (isApi) return NextResponse.next({ request: { headers } });
    const url = request.nextUrl.clone();
    url.pathname = `/${lang}${pathname === "/" ? "" : pathname}`;
    const response = NextResponse.rewrite(url, { request: { headers } });
    if (inPath && inPath !== saved) response.cookies.set(LANG_COOKIE, inPath, { path: "/", maxAge: 31_536_000, sameSite: "lax" });
    return response;
  };

  const role = request.cookies.get("role")?.value;
  const session = request.cookies.has("session");
  const refresh = request.cookies.get("refresh")?.value;

  // Employers don't browse jobs; everyone else does, signed in or not.
  if (/^\/jobs(\/|$)/.test(pathname) && role === "employer" && (session || refresh)) return NextResponse.redirect(new URL("/employer/jobs", request.url));
  if (!PRIVATE.test(pathname)) return serve();

  const area = roleOf(pathname);
  if ((session || refresh) && area && isRole(role) && role !== area) return NextResponse.redirect(new URL(HOME[role], request.url));
  if (session) return serve();

  const renewed = refresh ? await refreshSession(refresh) : null;
  if (renewed) {
    // The page being rendered needs the new token too, not just the browser.
    request.cookies.set("session", renewed.token);
    const response = serve();
    response.cookies.set(sessionCookie(renewed.token));
    response.cookies.set(refreshCookie(renewed.refresh));
    return response;
  }

  // API routes answer with their own 401.
  if (isApi) return NextResponse.next();

  const url = new URL(LOGIN[area ?? (isRole(role) ? role : "employer")], request.url);
  url.searchParams.set("next", pathname + search);
  const response = NextResponse.redirect(url);
  for (const name of ["refresh", "role"]) if (request.cookies.has(name)) response.cookies.delete(name);
  return response;
}

export const config = {
  // Everything except Next's own files, public files and open API routes.
  matcher: ["/api/private/:path*", "/((?!api/|_next/|images/|.*\\.[\\w]+$).*)"],
};
