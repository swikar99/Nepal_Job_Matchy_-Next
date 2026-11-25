"use server";

import { apiPost } from "@/lib/api/server";
import { parseContact, type ContactState } from "./schema";

export async function sendContactMessage(_: ContactState, form: FormData): Promise<ContactState> {
  const { values, errors } = parseContact(form);
  if (Object.keys(errors).length > 0) return { status: "error", errors, values };

  try {
    const { status } = await apiPost("/api/contact/", values);
    if (status >= 400) throw new Error(`Contact API ${status}`);
    return { status: "success" };
  } catch (error) {
    console.error(error);
    return {
      status: "error",
      message: "Your message wasn't sent. Try again, or email us instead.",
      values,
    };
  }
}
