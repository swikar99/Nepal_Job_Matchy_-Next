import Link from "next/link";
import { BellIcon, MessageCircleIcon } from "lucide-react";
import { Avatar } from "./avatar";
import { LanguageSwitch } from "@/i18n/language-switch";
import { requireSession } from "@/features/session/server";
import type { Role } from "@/lib/auth/tokens";
import { countMessages, countNotifications } from "@/features/jobseeker/queries";
import { getT } from "@/i18n/server";

const iconLink = "relative flex size-11 shrink-0 items-center justify-center rounded-full transition-colors outline-none hover:bg-primary-50 focus-visible:ring-3 focus-visible:ring-ring/50";
const Dot = ({ count }: { count: number }) =>
  count > 0 && <span aria-hidden className="absolute top-1 right-0.5 min-w-5 rounded-full bg-accent px-1 text-center text-xs leading-5 font-bold text-accent-foreground">{count > 99 ? "99+" : count}</span>;

/** Chat, notifications and account links in the dashboard header. */
export async function ShellUser({ role }: { role: Role }) {
  const tr = await getT();
  const [session, notices, messages] = await Promise.all([requireSession(role), countNotifications(role), countMessages(role)]);
  const name = session?.name || session?.email || "";
  return (
    <div className="flex items-center gap-1">
      <LanguageSwitch className="max-sm:hidden" />
      <Link href={`/${role}/chat`} className={iconLink} aria-label={messages ? tr("Chat, {0} unread", messages) : tr("Chat")}><MessageCircleIcon className="size-5" /><Dot count={messages} /></Link>
      <Link href={`/${role}/notifications`} className={iconLink} aria-label={notices ? tr("Notifications, {0} unread", notices) : tr("Notifications")}><BellIcon className="size-5" /><Dot count={notices} /></Link>
      <Link href={`/${role}/profile`} className="ml-1 flex min-h-11 min-w-11 items-center justify-center gap-2.5 rounded-full p-1 pr-3 outline-none hover:bg-primary-50 focus-visible:ring-3 focus-visible:ring-ring/50 max-sm:pr-1">
        <Avatar name={name} photo={session?.photo ?? null} size={36} />
        <span className="max-w-28 truncate lg:max-w-40 text-sm font-semibold max-sm:sr-only">{session?.name || (role === "employer" ? tr("My company") : tr("My profile"))}</span>
      </Link>
    </div>
  );
}
