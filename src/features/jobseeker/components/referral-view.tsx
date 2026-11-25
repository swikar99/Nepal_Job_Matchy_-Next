import { Avatar } from "@/components/dashboard/avatar";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/features/jobs/format";
import type { Role } from "@/lib/auth/tokens";
import { loadReferral } from "../queries";
import { CopyLink } from "./copy-link";
import { Card, PageTitle, Unavailable } from "./ui";
import { getT } from "@/i18n/server";

export async function ReferralView({ role }: { role: Role }) {
  const tr = await getT();
  const referral = await loadReferral(role);
  if (!referral) return <><PageTitle title={tr("Refer friends")} /><Unavailable what={tr("Your referral details")} /></>;
  const text = tr("Find work on JOB MATCHY Nepal: {0}", referral.link);
  return (
    <>
      <PageTitle tone="blue" title={tr("Refer friends")} lead={role === "employer" ? tr("Share your link with people who are hiring or looking.") : tr("Share your link and help someone find work.")} />
      <div className="space-y-6">
        <section className="rounded-[2rem] bg-accent p-6 text-primary-900 shadow-soft sm:p-10">
          <p className="font-heading text-7xl font-bold tracking-tight tabular-nums">{referral.total}</p>
          <p className="text-lg">{tr("{0} joined with your link", referral.total === 1 ? "friend" : "friends")}</p>
        </section>
        {referral.link && (
          <Card>
            <h2 className="font-heading text-2xl font-bold">{tr("Your link")}</h2>
            <p className="mt-3 rounded-xl bg-primary-50 px-4 py-3 break-all select-all">{referral.link}</p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <CopyLink link={referral.link} />
              <Button asChild size="xl" variant="outline" className="rounded-xl sm:h-13"><a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">{tr("Share on WhatsApp")}</a></Button>
            </div>
            {referral.code && <p className="mt-4 text-muted-foreground">{tr("Your code:")}{" "}<span className="font-semibold break-all text-foreground">{referral.code}</span></p>}
          </Card>
        )}
        <Card>
          <h2 className="font-heading text-2xl font-bold">{tr("Who joined")}</h2>
          {referral.people.length === 0 ? <p className="mt-3 text-muted-foreground">{tr("Nobody yet. Share your link to get started.")}</p> : (
            <ul className="mt-3 divide-y">
              {referral.people.map((p, i) => (
                <li key={i} className="flex items-center gap-4 py-3"><Avatar name={p.name} photo={null} /><span className="min-w-0 flex-1 font-semibold">{tr(p.name)}</span>{p.at && <span className="shrink-0 text-sm text-muted-foreground">{tr(formatDate(p.at))}</span>}</li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
