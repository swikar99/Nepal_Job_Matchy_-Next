import type { Role } from "@/lib/auth/tokens";

export type Session = { role: Role; name: string; email: string; photo: string | null };
