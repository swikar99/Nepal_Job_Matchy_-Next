"use server";

import { privateSave, type SaveResult } from "@/lib/api/private";

const MAX_FILE = 4 * 1024 * 1024;
const FILE_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const roomId = (value: unknown) => (Number.isSafeInteger(Number(value)) && Number(value) > 0 ? Number(value) : null);

export async function sendMessage(rawRoom: number, form: FormData): Promise<SaveResult> {
  const room = roomId(rawRoom);
  if (!room) return { ok: false, message: "That conversation couldn't be found." };
  const text = String(form.get("message") ?? "").trim().slice(0, 5000);
  const file = form.get("attachment");
  const path = `/api/chat/rooms/${room}/send/`;

  if (file instanceof File && file.size > 0) {
    if (!FILE_TYPES.includes(file.type)) return { ok: false, message: "Choose a JPG, PNG, WebP or PDF file." };
    if (file.size > MAX_FILE) return { ok: false, message: "Choose a file under 4 MB." };
    const body = new FormData();
    body.set("message_type", file.type === "application/pdf" ? "document" : "image");
    body.set("attachment", file);
    if (text) body.set("message", text);
    return privateSave(path, body, "POST");
  }
  if (!text) return { ok: false, message: "Write a message first." };
  return privateSave(path, { message: text, message_type: "text" }, "POST");
}

export async function markRead(rawRoom: number): Promise<SaveResult> {
  const room = roomId(rawRoom);
  return room ? privateSave(`/api/chat/rooms/${room}/mark-read/`, {}, "POST") : { ok: false };
}
