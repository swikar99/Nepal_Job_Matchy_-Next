import { Suspense } from "react";
import { ChatApp } from "@/features/chat/components/chat-app";
import { loadChat } from "@/features/chat/queries";
import { Loading } from "@/features/jobseeker/components/ui";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Chat" });

async function Chat({ searchParams }: PageProps<"/[lang]/employer/chat">) {
  const tr = await getT();
  const room = Number((await searchParams).room);
  const roomId = Number.isSafeInteger(room) && room > 0 ? room : null;
  return <ChatApp start={await loadChat("employer", roomId)} roomId={roomId} base="/employer/chat" empty={tr("No conversations yet. Shortlist or message a candidate to start one.")} />;
}

export default function ChatPage(props: PageProps<"/[lang]/employer/chat">) {
  return <Suspense fallback={<Loading />}><Chat {...props} /></Suspense>;
}
