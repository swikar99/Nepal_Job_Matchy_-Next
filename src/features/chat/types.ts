export type Room = { id: number; name: string; photo: string | null; jobTitle: string; preview: string; at: string | null; unread: number; canChat: boolean };
export type Message = { id: number; text: string; mine: boolean; at: string | null; attachment: { url: string; name: string; image: boolean } | null };
export type ChatStart = { rooms: Room[] | null; messages: Message[] | null; noPlan: boolean };
