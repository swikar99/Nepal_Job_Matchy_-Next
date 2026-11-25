import { isRecord, readErrors } from "@/lib/api/errors";
import type { ActionResult, RegisterField } from "./types";

const FIELDS: Record<string, RegisterField> = {
  email: "email",
  otp_code: "code",
  full_name: "name",
  phone: "phone",
  password: "password",
  password_confirm: "confirm",
  new_password: "password",
  confirm_password: "confirm",
};

/** Reads an auth endpoint's error into this feature's field names. */
export const readApiError = (status: number, data: unknown, fallback: string): Extract<ActionResult, { ok: false }> =>
  readErrors(status, data, fallback, FIELDS);

export function readTokens(data: unknown) {
  if (!isRecord(data)) return null;
  const token = [data.token, data.access_token, data.access].find(
    (value): value is string => typeof value === "string" && value.trim() !== "",
  );
  if (!token) return null;
  return { token: token.trim(), refresh: typeof data.refresh === "string" ? data.refresh.trim() : undefined };
}
