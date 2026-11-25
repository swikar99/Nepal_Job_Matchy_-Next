import "server-only";
import { redirect, unstable_rethrow } from "next/navigation";
import { getToken } from "@/lib/auth/session";
import { LOGIN, type Role } from "@/lib/auth/tokens";
import { readErrors } from "./errors";
import { apiGetPrivate, apiSend } from "./server";

export type SaveResult =
  | { ok: true; data?: unknown }
  | { ok: false; message?: string; errors?: Record<string, string | undefined>; expired?: boolean };

export const FAILED = "We couldn't save that. Try again in a minute.";

/**
 * Reads a private endpoint for a page. Sends people to log in when the API
 * rejects their session; returns null when it can't be reached or has nothing.
 */
export async function privateGet(path: string, role: Role = "jobseeker"): Promise<{ status: number; data: unknown } | null> {
  const token = await getToken();
  if (!token) redirect(LOGIN[role]);
  let result: { status: number; data: unknown };
  try {
    result = await apiGetPrivate(path, token);
  } catch (error) {
    unstable_rethrow(error);
    console.error("private read failed", path, error);
    return null;
  }
  if (result.status === 401) redirect(LOGIN[role]);
  return result.status >= 500 ? null : result;
}

/** Writes to a private endpoint from a server action. */
export async function privateSave(path: string, body: Record<string, unknown> | FormData, method: "POST" | "PATCH" | "DELETE" = "PATCH"): Promise<SaveResult> {
  const token = await getToken();
  if (!token) return { ok: false, expired: true };
  try {
    const keys = body instanceof FormData ? [...body.keys()] : Object.keys(body);
    const { status, data } = await apiSend(path, body, { method, token, timeout: 30_000 });
    if (status === 401) return { ok: false, expired: true };
    if (status < 400) return { ok: true, data };
    return readErrors(status, data, FAILED, Object.fromEntries(keys.map((key) => [key, key])));
  } catch (error) {
    unstable_rethrow(error);
    console.error("private save failed", path, error);
    return { ok: false, message: FAILED };
  }
}
