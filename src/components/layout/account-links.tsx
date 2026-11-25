import Link from "next/link";
import { Button } from "@/components/ui/button";
import { peekSession } from "@/lib/auth/session";
import { HOME } from "@/lib/auth/tokens";
import { cn } from "@/lib/utils";
import { useT } from "#i18n";
import { getT } from "@/i18n/server";

export function SignedOutLinks() {
  const tr = useT();
  return (
    <>
      <Button asChild variant="ghost" size="lg" className="hidden h-10 rounded-full px-4 md:inline-flex xl:px-3 2xl:px-4"><Link href="/jobseeker-login">{tr("Log in")}</Link></Button>
      <Button asChild variant="outline" size="lg" className="hidden h-10 rounded-full px-4 md:inline-flex xl:px-3 2xl:px-4"><Link href="/jobseeker-register">{tr("Sign up")}</Link></Button>
      <Button asChild size="lg" className={cn("h-10 rounded-full px-3.5 sm:px-5 xl:px-4 2xl:px-5", tr.lang === "ne" && "max-sm:hidden")}><Link href="/login" data-account={tr.lang === "ne" ? undefined : "out"}>{tr("Post a job")}</Link></Button>
    </>
  );
}

export async function AccountLinks() {
  const tr = await getT();
  const role = await peekSession();
  if (!role) return <SignedOutLinks />;
  return <Button asChild size="lg" className={cn("h-10 rounded-full px-3 max-[22rem]:px-2.5 max-[22rem]:text-xs! sm:px-5", tr.lang === "ne" && "max-sm:hidden")}><Link href={HOME[role]} data-account={tr.lang === "ne" ? undefined : "in"}>{tr("My dashboard")}</Link></Button>;
}

export function SignedOutMenu() {
  const tr = useT();
  return (
    <>
      <Button asChild size="xl"><Link href="/jobseeker-register">{tr("Sign up")}</Link></Button>
      <Button asChild size="xl" variant="outline"><Link href="/jobseeker-login">{tr("Log in")}</Link></Button>
      <Button asChild size="xl" variant="accent"><Link href="/login">{tr("Post a job")}</Link></Button>
    </>
  );
}

export async function AccountMenu() {
  const tr = await getT();
  const role = await peekSession();
  return role ? <Button asChild size="xl"><Link href={HOME[role]}>{tr("My dashboard")}</Link></Button> : <SignedOutMenu />;
}
