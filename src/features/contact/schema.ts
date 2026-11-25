export type ContactFields = { name: string; email: string; subject: string; address: string; message: string };
export type ContactState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Partial<Record<keyof ContactFields, string>>;
  values?: ContactFields;
};

const LIMITS: Record<keyof ContactFields, number> = { name: 100, email: 254, subject: 200, address: 200, message: 5000 };

export function parseContact(form: FormData) {
  const read = (key: keyof ContactFields) => String(form.get(key) ?? "").trim();
  const values: ContactFields = {
    name: read("name"),
    email: read("email"),
    subject: read("subject"),
    address: read("address"),
    message: read("message"),
  };
  const errors: ContactState["errors"] = {};
  if (!values.name) errors.name = "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = "Enter an email like name@example.com.";
  if (!values.subject) errors.subject = "Enter a subject.";
  if (!values.message) errors.message = "Write your message.";
  for (const key of Object.keys(LIMITS) as (keyof ContactFields)[]) {
    if (values[key].length > LIMITS[key]) errors[key] = `Keep this under ${LIMITS[key]} characters.`;
  }
  return { values, errors };
}
