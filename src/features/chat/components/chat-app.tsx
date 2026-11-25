"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { ArrowLeftIcon, PaperclipIcon, SendIcon, XIcon } from "lucide-react";
import { Avatar } from "@/components/dashboard/avatar";
import { cn } from "@/lib/utils";
import { markRead, sendMessage } from "../actions";
import type { ChatStart, Message, Room } from "../types";
import { useT } from "#i18n";

const MESSAGES_EVERY = 4000;
const ROOMS_EVERY = 15000;

// One format everywhere, then translated: browsers differ in which languages they can format.
const time = new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kathmandu" });
const day = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Kathmandu" });
const at = (format: Intl.DateTimeFormat, iso: string | null) => (iso && !Number.isNaN(Date.parse(iso)) ? format.format(new Date(iso)) : "");

type Failure = "session" | "network" | "plan" | null;

/** Starts from what the server rendered, then refreshes every `every` ms while the tab is visible. */
function usePolled<T>(url: string, every: number, first: T | null, blocked = false) {
  const [state, setState] = useState<{ url: string; data: T | null; failed: Failure }>({ url, data: first, failed: blocked ? "plan" : null });
  const [tick, setTick] = useState(0);
  const hasFirst = first !== null;
  useEffect(() => {
    if (blocked) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const load = async () => {
      if (!document.hidden) {
        try {
          const res = await fetch(url, { signal: controller.signal, cache: "no-store" });
          if (res.ok) {
            const data: T = await res.json();
            setState({ url, data, failed: null });
          } else {
            setState((s) => ({ url, data: s.url === url ? s.data : null, failed: res.status === 401 ? "session" : res.status === 403 ? "plan" : "network" }));
            if (res.status === 401 || res.status === 403) return;
          }
        } catch {
          if (controller.signal.aborted) return;
          setState((s) => ({ url, data: s.url === url ? s.data : null, failed: "network" }));
        }
      }
      timer = setTimeout(load, every);
    };
    // The server already sent the first answer.
    if (tick === 0 && hasFirst) timer = setTimeout(load, every);
    else void load();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [url, every, tick, blocked, hasFirst]);
  return { data: state.url === url ? state.data : null, failed: state.url === url ? state.failed : null, reload: () => setTick((t) => t + 1) };
}

export function ChatApp({ roomId, base, empty, start }: { roomId: number | null; base: string; empty: string; start: ChatStart }) {
  const tr = useT();
  const { data: rooms, failed } = usePolled<Room[]>("/api/private/chat/rooms", ROOMS_EVERY, start.rooms, start.noPlan);
  const room = rooms?.find((r) => r.id === roomId) ?? null;

  return (
    <div className="grid h-[calc(100dvh-12.25rem-env(safe-area-inset-bottom))] min-h-[24rem] grid-cols-1 sm:h-[calc(100dvh-13.5rem)] overflow-hidden rounded-3xl border bg-card shadow-soft sm:rounded-[2rem] lg:h-[calc(100dvh-9.5rem)] lg:grid-cols-[16rem_minmax(0,1fr)] xl:grid-cols-[20rem_minmax(0,1fr)]">
      <div className={cn("flex min-h-0 min-w-0 flex-col lg:border-r", roomId && "max-lg:hidden")}>
        <h1 className="bg-stage px-5 py-4 font-heading text-2xl sm:px-6 sm:py-6 sm:text-3xl font-bold tracking-tight text-white">{tr("Chat")}</h1>
        <RoomList rooms={rooms} failed={failed} current={roomId} base={base} empty={tr(empty)} />
      </div>
      <div className={cn("min-h-0 min-w-0", !roomId && "max-lg:hidden")}>
        {roomId ? <Conversation key={roomId} id={roomId} room={room} base={base} first={start.messages} /> : (
          <p className="flex h-full items-center justify-center p-8 text-center text-lg text-muted-foreground">{tr("Choose a conversation to start chatting.")}</p>
        )}
      </div>
    </div>
  );
}

function RoomList({ rooms, failed, current, base, empty }: { rooms: Room[] | null; failed: Failure; current: number | null; base: string; empty: string }) {
  const tr = useT();
  if (failed === "plan") return <p className="p-6 text-muted-foreground">{tr("Chat isn't part of your current plan.")}{" "}<Link href="/employer/packages" className="font-semibold text-primary underline underline-offset-4">{tr("See plans")}</Link></p>;
  if (!rooms) return <p role="status" className="p-6 text-muted-foreground">{failed === "session" ? tr("Your session has ended. Log in again.") : failed ? tr("Conversations aren't loading. We'll keep trying.") : tr("Loading conversations…")}</p>;
  if (rooms.length === 0) return <p className="p-6 text-muted-foreground">{tr(empty)}</p>;
  return (
    <ul className="min-h-0 flex-1 overflow-y-auto p-2">
      {rooms.map((r) => (
        <li key={r.id}>
          <Link href={`${base}?room=${r.id}`} aria-current={r.id === current ? "page" : undefined}
            className={cn("flex items-center gap-3 rounded-2xl p-3 outline-none hover:bg-primary-50 focus-visible:ring-3 focus-visible:ring-ring/50", r.id === current && "bg-primary-100")}>
            <Avatar name={r.name} photo={r.photo} size={44} />
            <span className="min-w-0 flex-1">
              <span className="flex justify-between gap-2"><span className="truncate font-semibold">{r.name}</span><span className="shrink-0 text-xs text-muted-foreground">{tr(at(day, r.at))}</span></span>
              <span className="block truncate text-sm text-muted-foreground">{r.preview || r.jobTitle}</span>
            </span>
            {r.unread > 0 && r.id !== current && <span className="rounded-full bg-accent px-2 text-sm font-bold text-accent-foreground">{r.unread}<span className="sr-only">{" "}{tr("unread")}</span></span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}

type Draft = { key: number; text: string; failed?: string };

function Conversation({ id, room, base, first }: { id: number; room: Room | null; base: string; first: Message[] | null }) {
  const tr = useT();
  const { data: messages, failed, reload } = usePolled<Message[]>(`/api/private/chat/rooms/${id}`, MESSAGES_EVERY, first);
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [pending, start] = useTransition();
  const nextKey = useRef(0);
  const end = useRef<HTMLDivElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const last = messages?.at(-1)?.id;

  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [last, drafts.length]);
  // Opening a conversation, or getting a new message in it, marks it as read.
  useEffect(() => { if (last) void markRead(id).catch(() => {}); }, [id, last]);

  function send() {
    const message = text.trim();
    if ((!message && !file) || pending) return;
    const key = nextKey.current++;
    const form = new FormData();
    form.set("message", message);
    if (file) form.set("attachment", file);
    setDrafts((d) => [...d, { key, text: message || file?.name || "" }]);
    setText("");
    setFile(null);
    start(async () => {
      const result = await sendMessage(id, form).catch(() => ({ ok: false as const, message: undefined, errors: undefined, expired: false }));
      if (result.ok) {
        setDrafts((d) => d.filter((x) => x.key !== key));
        reload();
      } else {
        const why = result.expired ? tr("Your session has ended. Log in again.") : (result.message ?? Object.values(result.errors ?? {})[0] ?? tr("Not sent. Check your connection."));
        setDrafts((d) => d.map((x) => (x.key === key ? { ...x, failed: why } : x)));
      }
    });
  }

  const name = room?.name ?? tr("Conversation");
  const closed = room !== null && !room.canChat;
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-3 border-b px-3 py-2 sm:px-6 sm:py-3">
        <Link href={base} aria-label={tr("Back to conversations")} className="flex size-11 shrink-0 items-center justify-center rounded-full outline-none hover:bg-primary-50 focus-visible:ring-3 focus-visible:ring-ring/50 lg:hidden"><ArrowLeftIcon className="size-5" /></Link>
        <Avatar name={name} photo={room?.photo ?? null} size={44} />
        <div className="min-w-0"><h2 className="truncate font-heading text-lg font-bold">{name}</h2>{room?.jobTitle && <p className="truncate text-sm text-muted-foreground">{room.jobTitle}</p>}</div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto bg-primary-100/60 p-3 sm:p-6" role="log" aria-label={tr("Messages with {0}", name)}>
        {!messages && <p role="status" className="text-center text-muted-foreground">{failed === "session" ? tr("Your session has ended. Log in again.") : failed ? tr("Messages aren't loading. We'll keep trying.") : tr("Loading messages…")}</p>}
        {messages?.length === 0 && drafts.length === 0 && <p className="text-center text-muted-foreground">{tr("Say hello to start the conversation.")}</p>}
        <ol className="space-y-2">
          {messages?.map((m, i) => {
            const newDay = at(day, m.at) !== at(day, messages[i - 1]?.at ?? null);
            return (
              <li key={m.id}>
                {newDay && m.at && <p className="py-3 text-center text-sm text-muted-foreground">{tr(at(day, m.at))}</p>}
                <div className={cn("flex", m.mine && "justify-end")}>
                  <div className={cn("max-w-[85%] rounded-2xl px-4 py-2.5 sm:max-w-[70%]", m.mine ? "rounded-br-md bg-primary text-white" : "rounded-bl-md bg-card shadow-soft")}>
                    <span className="sr-only">{m.mine ? tr("You") : name}: </span>
                    {m.attachment && <a href={m.attachment.url} target="_blank" rel="noopener noreferrer" className="mb-1 flex items-center gap-2 font-semibold underline underline-offset-2"><PaperclipIcon aria-hidden className="size-4 shrink-0" /><span className="break-all">{m.attachment.name}</span></a>}
                    {m.text && <p className="break-words whitespace-pre-line">{m.text}</p>}
                    <p className={cn("mt-0.5 text-right text-xs", m.mine ? "text-white/75" : "text-muted-foreground")}>{tr(at(time, m.at))}</p>
                  </div>
                </div>
              </li>
            );
          })}
          {drafts.map((d) => (
            <li key={`draft-${d.key}`} className="flex flex-col items-end gap-1">
              <p className={cn("max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 break-words whitespace-pre-line text-white opacity-60 sm:max-w-[70%]", d.failed && "bg-destructive")}>{d.text}</p>
              {d.failed ? (
                <p role="alert" className="text-sm text-destructive">{d.failed}{" "}
                  <button type="button" className="min-h-11 font-semibold underline" onClick={() => { setText(d.text); setDrafts((all) => all.filter((x) => x.key !== d.key)); }}>{tr("Edit and resend")}</button>
                </p>
              ) : <p className="text-xs text-muted-foreground">{tr("Sending…")}</p>}
            </li>
          ))}
        </ol>
        <div ref={end} />
      </div>

      {closed ? <p className="border-t p-5 text-center text-muted-foreground">{tr("This conversation is closed.")}</p> : (
        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="border-t p-2 sm:p-4">
          {file && (
            <p className="mb-2 flex w-fit max-w-full items-center gap-2 rounded-full bg-primary-50 py-1.5 pr-2 pl-4 text-sm"><span className="truncate">{file.name}</span>
              <button type="button" aria-label={tr("Remove attachment")} onClick={() => setFile(null)} className="relative shrink-0 rounded-full p-1 after:absolute after:-inset-2.5 hover:bg-primary-100"><XIcon className="size-4" /></button></p>
          )}
          <div className="flex items-end gap-1.5 sm:gap-2">
            <button type="button" aria-label={tr("Attach a file")} onClick={() => picker.current?.click()} className="flex size-11 shrink-0 items-center justify-center rounded-full outline-none hover:bg-primary-50 max-sm:mb-0.5 sm:size-12 focus-visible:ring-3 focus-visible:ring-ring/50"><PaperclipIcon className="size-5" /></button>
            <input ref={picker} type="file" hidden accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(e) => { setFile(e.target.files?.[0] ?? null); e.target.value = ""; }} />
            <label htmlFor="chat-message" className="sr-only">{tr("Message")}</label>
            <textarea id="chat-message" rows={1} value={text} maxLength={5000} placeholder={tr("Write a message")} onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }}
              className="field-sizing-content max-h-36 min-h-12 min-w-0 flex-1 resize-none rounded-2xl border border-input bg-background px-4 py-3 shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50" />
            <button type="submit" aria-label={tr("Send message")} disabled={pending || (!text.trim() && !file)} className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-white outline-none hover:bg-primary-600 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-40"><SendIcon className="size-5" /></button>
          </div>
        </form>
      )}
    </div>
  );
}
