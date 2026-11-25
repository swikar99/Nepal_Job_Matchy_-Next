import type { Role } from "./types";

const HOME: Record<Role, string> = { jobseeker: "/jobseeker/jobs", employer: "/employer/overview" };
export const AFTER_REGISTER: Record<Role, string> = { jobseeker: "/jobseeker-register/profile", employer: "/employer-register/profile" };

const AREAS: Record<Role, string[]> = {
  jobseeker: ["/jobseeker", "/jobseeker-register/profile", "/set-password"],
  employer: ["/employer", "/employer-register/profile", "/settings", "/set-password"],
};

/** Where to go after login: `next` if it's a page this role can open, otherwise its home. */
export function afterLogin(role: Role, next: string) {
  try {
    const base = "http://internal";
    const url = new URL(next, base);
    const allowed = next.startsWith("/") && url.origin === base &&
      AREAS[role].some((area) => url.pathname === area || url.pathname.startsWith(`${area}/`));
    return allowed ? url.pathname + url.search : HOME[role];
  } catch {
    return HOME[role];
  }
}
