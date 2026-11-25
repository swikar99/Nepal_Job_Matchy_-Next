import { roomsPath, toRooms } from "@/features/chat/queries";
import { apiGetPrivate } from "@/lib/api/server";
import { getToken, peekSession } from "@/lib/auth/session";

export async function GET() {
  const token = await getToken();
  if (!token) return Response.json(null, { status: 401 });
  try {
    const { status, data } = await apiGetPrivate(roomsPath, token);
    return status < 400 ? Response.json(toRooms(data, (await peekSession()) ?? "jobseeker")) : Response.json(null, { status: status === 401 || status === 403 ? status : 502 });
  } catch {
    return Response.json(null, { status: 502 });
  }
}
