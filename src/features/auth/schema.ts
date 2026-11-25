import type { FieldErrors, RegisterField, RegisterValues, Role } from "./types";

export const CODE_LENGTH = 6;

export const PASSWORD_RULES: { label: string; test: RegExp }[] = [
  { label: "8 characters or more", test: /.{8,}/ },
  { label: "An uppercase letter", test: /[A-Z]/ },
  { label: "A lowercase letter", test: /[a-z]/ },
  { label: "A number", test: /[0-9]/ },
  { label: "A special character, like ! or @", test: /[!@#$%^&*(),.?":{}|<>]/ },
];

export const isEmail = (value: string) => value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
export const isCode = (value: string) => new RegExp(`^\\d{${CODE_LENGTH}}$`).test(value);

/** Checks only the given fields, so each step can validate itself. */
export function validate(values: RegisterValues, fields: RegisterField[], role: Role): FieldErrors {
  const rules: Record<RegisterField, () => string | undefined> = {
    email: () => (isEmail(values.email.trim()) ? undefined : "Enter an email like name@example.com."),
    code: () => (isCode(values.code) ? undefined : `Enter the ${CODE_LENGTH}-digit code.`),
    name: () => {
      const name = values.name.trim();
      if (!name) return role === "employer" ? "Enter your company name." : "Enter your full name.";
      return name.length > 150 ? "Keep this under 150 characters." : undefined;
    },
    phone: () => (/^\d{10}$/.test(values.phone) ? undefined : "Enter a 10-digit phone number."),
    password: () =>
      PASSWORD_RULES.every(({ test }) => test.test(values.password)) && values.password.length <= 128
        ? undefined
        : "Choose a password that meets every rule below.",
    confirm: () => (values.confirm === values.password ? undefined : "The passwords don't match."),
  };
  const errors: FieldErrors = {};
  for (const field of fields) {
    const error = rules[field]();
    if (error) errors[field] = error;
  }
  return errors;
}
