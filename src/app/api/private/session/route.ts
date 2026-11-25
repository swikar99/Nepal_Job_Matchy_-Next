import { checkSession } from "@/features/session/server";
import { peekSession } from "@/lib/auth/session";

/** Lets open tabs confirm the session is still good. */
export async function GET() {
  const role = await peekSession();
  if (!role) return Response.json(null, { status: 401 });
  const session = await checkSession(role);
  if (session === "none" || session === "other") return Response.json(null, { status: 401 });
  if (session === "down") return Response.json(null, { status: 503 });
  return Response.json(session, { headers: { "Cache-Control": "no-store" } });
}
