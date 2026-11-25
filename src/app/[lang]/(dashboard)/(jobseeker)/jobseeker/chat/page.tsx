import { Suspense } from "react";
import { ChatApp } from "@/features/chat/components/chat-app";
import { loadChat } from "@/features/chat/queries";
import { Loading } from "@/features/jobseeker/components/ui";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Chat" });

async function Chat({ searchParams }: PageProps<"/[lang]/jobseeker/chat">) {
  const tr = await getT();
  const room = Number((await searchParams).room);
  const roomId = Number.isSafeInteger(room) && room > 0 ? room : null;
  return <ChatApp start={await loadChat("jobseeker", roomId)} roomId={roomId} base="/jobseeker/chat" empty={tr("No conversations yet. An employer can chat with you after you apply and match.")} />;
}

// The boundary belongs to the page, so moving between dashboard pages never waits.
export default function ChatPage(props: PageProps<"/[lang]/jobseeker/chat">) {
  return <Suspense fallback={<Loading />}><Chat {...props} /></Suspense>;
}
