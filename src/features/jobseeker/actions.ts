"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { privateSave, type SaveResult } from "@/lib/api/private";
import { clearSession } from "@/lib/auth/session";
import { PASSWORD_RULES } from "@/features/auth/schema";

const isSlug = (value: unknown): value is string => typeof value === "string" && /^[\w-]{1,200}$/.test(value);
const isId = (value: unknown) => Number.isSafeInteger(Number(value)) && Number(value) > 0;

export async function toggleSaved(slug: string): Promise<SaveResult> {
  if (!isSlug(slug)) return { ok: false, message: "That job couldn't be found." };
  const result = await privateSave(`/api/jobs/${slug}/bookmark/`, {}, "POST");
  if (result.ok) refresh();
  return result;
}

export async function applyToJob(slug: string, videoId: number): Promise<SaveResult> {
  if (!isSlug(slug)) return { ok: false, message: "That job couldn't be found." };
  if (!isId(videoId)) return { ok: false, message: "Choose a video to apply with." };
  const form = new FormData();
  form.set("video_resume_id", String(Number(videoId)));
  const result = await privateSave(`/api/jobs/${slug}/apply/`, form, "POST");
  if (result.ok) refresh();
  return result;
}

export async function readNotice(id: string): Promise<SaveResult> {
  if (!/^[\w-]{1,64}$/.test(String(id))) return { ok: false };
  const result = await privateSave(`/api/notifications/${id}/mark-read/`, {}, "POST");
  if (result.ok) refresh();
  return result;
}

export async function readAllNotices(): Promise<SaveResult> {
  const result = await privateSave("/api/notifications/mark-all-read/", {}, "POST");
  if (result.ok) refresh();
  return result;
}

export async function savePreference(key: string, on: boolean): Promise<SaveResult> {
  if (!/^[a-z_]{1,60}$/.test(String(key))) return { ok: false, message: "That setting couldn't be found." };
  return privateSave("/api/notifications/preferences/", { [key]: on === true });
}

export async function changePassword(_: SaveResult | null, form: FormData): Promise<SaveResult> {
  const read = (key: string) => String(form.get(key) ?? "");
  const data = { current_password: read("current_password"), new_password: read("new_password"), confirm_password: read("confirm_password") };
  const errors: Record<string, string> = {};
  if (!data.current_password) errors.current_password = "Enter your current password.";
  const missing = PASSWORD_RULES.filter(({ test }) => !test.test(data.new_password)).map(({ label }) => label.toLowerCase());
  if (missing.length > 0) errors.new_password = `Your new password still needs: ${missing.join(", ")}.`;
  if (data.confirm_password !== data.new_password) errors.confirm_password = "The passwords don't match.";
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return privateSave("/api/auth/change-password/", data, "POST");
}

export async function deleteAccount(_: SaveResult | null, form: FormData): Promise<SaveResult> {
  const password = String(form.get("password") ?? "");
  if (!password) return { ok: false, errors: { password: "Enter your password." } };
  if (form.get("confirm") !== "DELETE") return { ok: false, errors: { confirm: "Type DELETE to confirm." } };
  const result = await privateSave("/api/auth/delete-account/", { password, confirm_deletion: true }, "DELETE");
  if (!result.ok) return result;
  await clearSession();
  redirect("/");
}
