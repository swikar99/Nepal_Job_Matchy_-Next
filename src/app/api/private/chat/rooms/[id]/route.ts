import { messagesPath, toMessages } from "@/features/chat/queries";
import { apiGetPrivate } from "@/lib/api/server";
import { getToken } from "@/lib/auth/session";

export async function GET(_: Request, { params }: RouteContext<"/api/private/chat/rooms/[id]">) {
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) return Response.json(null, { status: 404 });
  const token = await getToken();
  if (!token) return Response.json(null, { status: 401 });
  try {
    const { status, data } = await apiGetPrivate(messagesPath(id), token);
    return status < 400 ? Response.json(toMessages(data)) : Response.json(null, { status: status === 401 ? 401 : 502 });
  } catch {
    return Response.json(null, { status: 502 });
  }
}
