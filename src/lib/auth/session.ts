import "server-only";
import { cookies } from "next/headers";
import { isRole, refreshCookie, roleCookie, sessionCookie, type Role } from "./tokens";

/** The signed-in user's API token, if any. The API still has to accept it. */
export async function getToken() {
  return (await cookies()).get("session")?.value;
}

/** Who this browser says is signed in, without asking the API. Use it for display only. */
export async function peekSession(): Promise<Role | null> {
  const store = await cookies();
  const role = store.get("role")?.value;
  return isRole(role) && (store.has("session") || store.has("refresh")) ? role : null;
}

/** Stores the API tokens where page scripts can't read them. */
export async function saveSession(role: Role, token: string, refresh?: string) {
  const store = await cookies();
  store.set(sessionCookie(token));
  store.set(roleCookie(role));
  if (refresh) store.set(refreshCookie(refresh));
  else store.delete("refresh");
}

export async function clearSession() {
  const store = await cookies();
  for (const name of ["session", "refresh", "role"]) store.delete(name);
}
