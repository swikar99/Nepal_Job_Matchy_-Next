export type Role = "jobseeker" | "employer";
export type RegisterField = "email" | "code" | "name" | "phone" | "password" | "confirm";
export type RegisterValues = Record<RegisterField, string>;
export type FieldErrors = Partial<Record<RegisterField, string>>;

export type ActionResult =
  | { ok: true }
  | { ok: false; message?: string; errors?: FieldErrors };

/** `signedIn` is false when the account exists but the API returned no token. */
export type RegisterResult = { ok: true; signedIn: boolean } | Extract<ActionResult, { ok: false }>;

export type LoginState = {
  message?: string;
  errors?: Pick<FieldErrors, "email" | "password">;
  email?: string;
};
