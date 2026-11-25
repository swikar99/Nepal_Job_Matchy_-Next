import "server-only";
import { isRecord } from "@/lib/api/errors";
import { privateGet } from "@/lib/api/private";
import { mediaUrl } from "@/lib/api/server";
import type { Role } from "@/lib/auth/tokens";
import { str } from "@/features/profile/queries";
import type { ChatStart, Message, Room } from "./types";

type Row = Record<string, unknown>;
const KEYS = ["results", "data", "messages", "chat_rooms", "rooms", "items", "payload"];

/** Chat endpoints wrap their lists in different ways. */
function listIn(data: unknown, depth = 0): Row[] {
  if (Array.isArray(data)) return data.filter(isRecord);
  if (!isRecord(data) || depth > 2) return [];
  for (const key of KEYS) {
    if (key in data) {
      const found = listIn(data[key], depth + 1);
      if (found.length > 0) return found;
    }
  }
  return [];
}

export const toRooms = (data: unknown, role: Role): Room[] =>
  listIn(data)
    .map((r) => {
      const employer = isRecord(r.employer) ? r.employer : {};
      const seeker = isRecord(r.job_seeker) ? r.job_seeker : {};
      const forEmployer = role === "employer";
      return {
        id: Number(r.id),
        name: forEmployer ? str(seeker.name) || "Candidate" : str(employer.name) || str(employer.company_name) || "Employer",
        photo: mediaUrl(forEmployer ? seeker.profile_picture : (employer.logo ?? employer.company_logo)),
        jobTitle: str(r.job_title),
        preview: str(r.last_message_preview),
        at: str(r.last_message_at) || null,
        unread: Number((forEmployer ? r.unread_count_employer : r.unread_count_jobseeker) ?? r.unread_count) || 0,
        canChat: r.can_chat !== false && r.is_active !== false,
      };
    })
    .filter((r) => Number.isSafeInteger(r.id) && r.id > 0)
    .sort((a, b) => (b.at ?? "").localeCompare(a.at ?? ""));

export const toMessages = (data: unknown): Message[] =>
  listIn(data)
    .map((r) => {
      const url = mediaUrl(r.attachment_url);
      return {
        id: Number(r.id),
        text: str(r.message),
        mine: r.is_mine === true,
        at: str(r.created_at) || null,
        attachment: url ? { url, name: str(r.attachment_name) || "Attachment", image: r.message_type === "image" } : null,
      };
    })
    .sort((a, b) => (a.at ?? "").localeCompare(b.at ?? "") || a.id - b.id);

export const roomsPath = "/api/chat/my-chats/?page_size=100";
export const messagesPath = (room: number) => `/api/chat/rooms/${room}/messages/?page=1&page_size=100&ordering=-created_at`;

/** What the chat page needs for its first render. */
export async function loadChat(role: Role, room: number | null): Promise<ChatStart> {
  const [rooms, messages] = await Promise.all([privateGet(roomsPath, role), room ? privateGet(messagesPath(room), role) : null]);
  return {
    rooms: rooms && rooms.status < 400 ? toRooms(rooms.data, role) : null,
    messages: messages && messages.status < 400 ? toMessages(messages.data) : null,
    noPlan: rooms?.status === 403,
  };
}
