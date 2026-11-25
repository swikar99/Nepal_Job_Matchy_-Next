import "server-only";
import { cache } from "react";
import { redirect, unstable_rethrow } from "next/navigation";
import { isRecord } from "@/lib/api/errors";
import { apiGetPrivate, mediaUrl } from "@/lib/api/server";
import { getToken, peekSession } from "@/lib/auth/session";
import { HOME, LOGIN, type Role } from "@/lib/auth/tokens";
import type { Session } from "./types";

const PROFILE: Record<Role, string> = { jobseeker: "/api/profile/jobseeker/", employer: "/api/profile/company/" };
const text = (value: unknown) => (typeof value === "string" ? value : "");

/** "none" means signed out, "other" means signed in as the other role, "down" means the API can't be reached. */
type Checked = Session | "none" | "other" | "down";

/** Asks the API whether this browser is signed in as `role`. */
export const checkSession = cache(async (role: Role): Promise<Checked> => {
  const token = await getToken();
  if (!token) return "none";
  try {
    const { status, data } = await apiGetPrivate(PROFILE[role], token);
    if (status === 401) return "none";
    if (status === 403) return "other";
    if (status >= 500) return "down";
    const p = isRecord(data) ? data : {};
    const user = isRecord(p.user) ? p.user : {};
    return {
      role,
      name: status < 400 ? text(p.full_name) : "",
      email: text(p.user_email) || text(user.email),
      photo: mediaUrl(role === "jobseeker" ? (p.profile_picture ?? p.profile_picture_url) : (p.logo_url ?? p.logo)),
    };
  } catch (error) {
    unstable_rethrow(error);
    return "down";
  }
});

/** The session for a private area. Sends everyone else somewhere they can use. */
export async function requireSession(role: Role): Promise<Session | null> {
  const session = await checkSession(role);
  if (session === "none") redirect(LOGIN[role]);
  if (session === "other") {
    const actual = await peekSession();
    redirect(actual && actual !== role ? HOME[actual] : LOGIN[role]);
  }
  return session === "down" ? null : session;
}
