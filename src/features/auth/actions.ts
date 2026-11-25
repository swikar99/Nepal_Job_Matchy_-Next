"use server";

import { redirect } from "next/navigation";
import { apiPost, apiSend } from "@/lib/api/server";
import { clearSession, getToken, saveSession } from "@/lib/auth/session";
import { findRefresh } from "@/lib/auth/tokens";
import { readApiError, readTokens } from "./api-errors";
import { AFTER_REGISTER, afterLogin } from "./redirects";
import { isCode, isEmail, PASSWORD_RULES, validate } from "./schema";
import type { ActionResult, LoginState, RegisterResult, RegisterValues, Role } from "./types";

const OFFLINE = "We couldn't reach JOB MATCHY. Check your connection and try again.";

const field = (value: unknown) => (typeof value === "string" ? value : "");

export async function sendCode(rawEmail: string): Promise<ActionResult> {
  const email = field(rawEmail).trim();
  if (!isEmail(email)) return { ok: false, errors: { email: "Enter an email like name@example.com." } };
  try {
    const { status, data } = await apiPost("/api/auth/send-otp/", { email, purpose: "email_verification" });
    // The API can report a failure inside a 200 response.
    const failed = status >= 400 || Boolean((data as { error?: unknown } | null)?.error);
    return failed ? readApiError(status, data, "We couldn't send the code. Try again in a minute.") : { ok: true };
  } catch (error) {
    console.error("send-otp failed", error);
    return { ok: false, message: OFFLINE };
  }
}

export async function verifyCode(rawEmail: string, rawCode: string): Promise<ActionResult> {
  const email = field(rawEmail).trim();
  const code = field(rawCode);
  if (!isEmail(email) || !isCode(code)) return { ok: false, errors: { code: "Enter the 6-digit code." } };
  try {
    const { status, data } = await apiPost("/api/auth/verify-otp/", { email, otp_code: code, otp_type: "email_verification" });
    return status >= 400 ? readApiError(status, data, "We couldn't check the code. Try again.") : { ok: true };
  } catch (error) {
    console.error("verify-otp failed", error);
    return { ok: false, message: OFFLINE };
  }
}

export async function registerAccount(rawRole: Role, raw: RegisterValues, referral?: string): Promise<RegisterResult> {
  const role: Role = rawRole === "employer" ? "employer" : "jobseeker";
  const values: RegisterValues = {
    email: field(raw?.email).trim(),
    code: field(raw?.code),
    name: field(raw?.name).trim(),
    phone: field(raw?.phone),
    password: field(raw?.password),
    confirm: field(raw?.confirm),
  };
  const errors = validate(values, ["email", "code", "name", "phone", "password", "confirm"], role);
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const referralCode = /^[\w-]{1,64}$/.test(field(referral)) ? referral : undefined;
  let response: { status: number; data: unknown; setCookies: string[] };
  try {
    response = await apiPost(
      "/api/auth/register/",
      {
        email: values.email,
        full_name: values.name,
        phone: values.phone,
        user_type: role,
        password: values.password,
        password_confirm: values.confirm,
        otp_code: values.code,
        ...(referralCode && { referral_code: referralCode }),
      },
      25_000,
    );
  } catch (error) {
    console.error("register failed", error);
    response = { status: 503, data: null, setCookies: [] };
  }

  // The API saves the account before later steps such as the welcome email, so a
  // server error can still mean success. Logging in tells us which it was.
  if (response.status >= 500) {
    const login = await apiPost(`/api/auth/${role}-login/`, { email: values.email, password: values.password }).catch(() => null);
    if (login && login.status < 400 && readTokens(login.data)) response = login;
  }

  if (response.status >= 400) {
    return readApiError(response.status, response.data, "We couldn't create your account. Try again in a minute.");
  }
  const tokens = readTokens(response.data);
  if (tokens) await saveSession(role, tokens.token, findRefresh(response.setCookies, tokens.refresh));
  return { ok: true, signedIn: Boolean(tokens) };
}

export async function logIn(rawRole: Role, _: LoginState, form: FormData): Promise<LoginState> {
  const role: Role = rawRole === "employer" ? "employer" : "jobseeker";
  const email = field(form.get("email")).trim();
  const password = field(form.get("password"));

  const errors: LoginState["errors"] = {};
  if (!isEmail(email)) errors.email = "Enter an email like name@example.com.";
  if (!password) errors.password = "Enter your password.";
  if (Object.keys(errors).length > 0) return { errors, email };

  let tokens: ReturnType<typeof readTokens>;
  let refresh: string | undefined;
  try {
    const { status, data, setCookies } = await apiPost(`/api/auth/${role}-login/`, { email, password });
    if (status >= 400) {
      const fallback = status >= 500 ? "We couldn't log you in. Try again in a minute." : "That email and password don't match.";
      const { message, errors } = readApiError(status, data, fallback);
      return { message, errors: { email: errors?.email, password: errors?.password }, email };
    }
    tokens = readTokens(data);
    refresh = findRefresh(setCookies, tokens?.refresh);
  } catch (error) {
    console.error("login failed", error);
    return { message: OFFLINE, email };
  }
  if (!tokens) return { message: "We couldn't log you in. Try again in a minute.", email };

  await saveSession(role, tokens.token, refresh);
  redirect(afterLogin(role, field(form.get("next"))));
}

/** Logs in with a Google ID token. On the register page, also creates a missing account. */
export async function continueWithGoogle(
  rawRole: Role,
  mode: "login" | "register",
  credential: string,
  query: { next?: string; referral?: string },
): Promise<{ message: string }> {
  const role: Role = rawRole === "employer" ? "employer" : "jobseeker";
  const idToken = field(credential);
  if (!idToken || idToken.length > 5000) return { message: "Google didn't complete the sign-in. Try again." };

  const path = role === "employer" ? "/api/auth/google-employer-login/" : "/api/auth/google-login/";
  const referral = field(query?.referral);
  const failed = "Google sign-in didn't work. Try again in a minute.";
  let tokens: ReturnType<typeof readTokens>;
  let refresh: string | undefined;
  let isNew = false;
  try {
    let response = await apiPost(path, { id_token: idToken });
    const body = response.data as { code?: unknown } | null;
    if (response.status === 404 && body?.code === "account_not_found") {
      if (mode !== "register") {
        return { message: "There's no account for that Google email yet. Create an account first." };
      }
      isNew = true;
      response = await apiPost(path, {
        id_token: idToken,
        user_type: role,
        ...(/^[\w-]{1,64}$/.test(referral) && { referral_code: referral }),
      });
    }
    if (response.status >= 400) {
      const { message, errors } = readApiError(response.status, response.data, failed);
      return { message: message ?? Object.values(errors ?? {})[0] ?? failed };
    }
    tokens = readTokens(response.data);
    refresh = findRefresh(response.setCookies, tokens?.refresh);
  } catch (error) {
    console.error("google sign-in failed", error);
    return { message: OFFLINE };
  }
  if (!tokens) return { message: failed };

  await saveSession(role, tokens.token, refresh);
  redirect(isNew ? AFTER_REGISTER[role] : afterLogin(role, field(query?.next)));
}

export async function logOut() {
  const token = await getToken();
  // Tell the API, but sign out here even if it can't be reached.
  if (token) await apiSend("/api/auth/logout/", {}, { token, timeout: 5_000 }).catch(() => null);
  await clearSession();
  redirect("/");
}

/* ---- Passwords ---- */

const passwordProblems = (password: string, confirm: string) => {
  const missing = PASSWORD_RULES.filter(({ test }) => !test.test(password)).map(({ label }) => label.toLowerCase());
  return {
    ...(missing.length > 0 && { password: `Your password still needs: ${missing.join(", ")}.` }),
    ...(password !== confirm && { confirm: "The passwords don't match." }),
  };
};

export async function requestReset(rawEmail: string): Promise<ActionResult> {
  const email = field(rawEmail).trim();
  if (!isEmail(email)) return { ok: false, errors: { email: "Enter an email like name@example.com." } };
  try {
    const { status, data } = await apiPost("/api/auth/password-reset-request/", { email });
    if (status === 429 || status >= 500) return readApiError(status, data, "We couldn't send the code. Try again in a minute.");
    // Unknown emails get the same answer, so this can't be used to look people up.
    return { ok: true };
  } catch (error) {
    console.error("password reset request failed", error);
    return { ok: false, message: OFFLINE };
  }
}

export async function resetPassword(raw: { email: string; code: string; password: string; confirm: string }): Promise<ActionResult> {
  const [email, code, password, confirm] = [field(raw?.email).trim(), field(raw?.code), field(raw?.password), field(raw?.confirm)];
  if (!isEmail(email)) return { ok: false, errors: { email: "Enter an email like name@example.com." } };
  const errors = { ...(!isCode(code) && { code: "Enter the 6-digit code." }), ...passwordProblems(password, confirm) };
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  try {
    const { status, data } = await apiPost("/api/auth/password-reset-otp-verify/", { email, otp_code: code, new_password: password, confirm_password: confirm });
    return status >= 400 ? readApiError(status, data, "We couldn't change your password. Check the code and try again.") : { ok: true };
  } catch (error) {
    console.error("password reset failed", error);
    return { ok: false, message: OFFLINE };
  }
}

export async function setNewPassword(raw: { password: string; confirm: string }): Promise<ActionResult & { expired?: boolean }> {
  const [password, confirm] = [field(raw?.password), field(raw?.confirm)];
  const errors = passwordProblems(password, confirm);
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  const token = await getToken();
  if (!token) return { ok: false, expired: true };
  try {
    const { status, data } = await apiSend("/api/auth/set-password/", { new_password: password, confirm_password: confirm }, { token });
    if (status === 401) return { ok: false, expired: true };
    return status >= 400 ? readApiError(status, data, "We couldn't save your password. Try again.") : { ok: true };
  } catch (error) {
    console.error("set password failed", error);
    return { ok: false, message: OFFLINE };
  }
}
