export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function text(value: unknown): string | undefined {
  if (typeof value === "string" && value.trim()) return value.trim().slice(0, 300);
  if (Array.isArray(value)) return text(value[0]);
}

export type ApiFailure<F extends string> = { ok: false; message?: string; errors?: Partial<Record<F, string>> };

/**
 * Field messages, from either of the API's shapes:
 * `{ error: { field_errors: [{ field, message }] } }` or `{ field: ["message"] }`.
 */
function fieldMessages(data: Record<string, unknown>): [string, string][] {
  const nested = isRecord(data.error) ? data.error : {};
  const found: [string, string][] = [];
  if (Array.isArray(nested.field_errors)) {
    for (const item of nested.field_errors) {
      const message = isRecord(item) ? text(item.message) : undefined;
      if (isRecord(item) && typeof item.field === "string" && message) found.push([item.field, message]);
    }
  }
  for (const [field, value] of Object.entries(data)) {
    const message = Array.isArray(value) ? text(value) : undefined;
    if (message) found.push([field, message]);
  }
  return found;
}

const readable = (field: string) => field.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());

/** Reduces an API error to one shape. `fields` maps API names to ours. */
export function readErrors<F extends string>(status: number, data: unknown, fallback: string, fields: Record<string, F>): ApiFailure<F> {
  if (status >= 500 || !isRecord(data)) return { ok: false, message: fallback };

  const errors: Partial<Record<F, string>> = {};
  const other: string[] = [];
  for (const [field, message] of fieldMessages(data)) {
    if (Object.hasOwn(fields, field)) errors[fields[field]] ??= message;
    // Fields this form doesn't show still need their reason shown.
    else other.push(field === "non_field_errors" || field === "__all__" ? message : `${readable(field)}: ${message}`);
  }
  if (Object.keys(errors).length > 0) return { ok: false, errors, ...(other.length > 0 && { message: other[0] }) };
  if (other.length > 0) return { ok: false, message: other[0] };

  const nested = isRecord(data.error) ? data.error : {};
  const message = [nested.user_message, nested.message, data.error, data.user_message, data.message, data.detail]
    .map(text)
    .find(Boolean);
  return { ok: false, message: message ?? fallback };
}
