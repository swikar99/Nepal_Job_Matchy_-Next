import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Building2Icon, CheckIcon, EyeIcon, FileTextIcon, UserIcon } from "lucide-react";
import { CompanyLogo } from "@/features/jobs/components/company-logo";
import { Loading, Unavailable } from "@/features/jobseeker/components/ui";
import { Facts, ProfileHeader, ProfileSection } from "@/features/profile/components/profile-view";
import { loadEmployerSetup } from "@/features/profile/queries";
import { employerStrength } from "@/features/profile/strength";
import { requireSession } from "@/features/session/server";
import { useT } from "#i18n";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Profile" });

const edit = (step: string) => `/employer/profile/edit?step=${step}`;
const isWebsite = (value: string) => /^https?:\/\//i.test(value);

function Document({ label, number, added }: { label: string; number: string; added: boolean }) {
  const tr = useT();
  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4">
      <span className="min-w-0 flex-1 basis-40"><span className="block font-semibold">{tr(label)}</span><span className="text-muted-foreground">{number || tr("No number yet")}</span></span>
      {added ? <span className="flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-800"><CheckIcon aria-hidden className="size-4" />{" "}{tr("File added")}</span> : <span className="rounded-full bg-muted px-3 py-1 text-sm font-semibold">{tr("No file yet")}</span>}
    </li>
  );
}

async function Profile() {
  const tr = await getT();
  const [session, company] = await Promise.all([requireSession("employer"), loadEmployerSetup()]);
  if (company === "expired") redirect("/login?next=/employer/profile");
  if (!company) return <Unavailable what={tr("Your company details")} />;
  const c = company;
  const name = c.full_name || session?.name || tr("Your company");
  const details = c.industry_type || c.organization_type || c.company_size || c.founded_year || c.website || session?.email;
  const contact = c.hr_name || c.hr_position || c.hr_phone || c.hr_address || c.hr_bio;

  return (
    <div className="space-y-6">
      <ProfileHeader
        name={name}
        lead={c.industry_type}
        strength={employerStrength(c)}
        picture={<span className="rounded-[1.4rem] bg-white/15 p-1.5"><CompanyLogo name={name} logo={session?.photo ?? null} size={112} /></span>}
      />
      <ProfileSection icon={Building2Icon} tone={0} title={tr("Company")} href={edit("company")} empty={details ? undefined : tr("Add your logo, industry and website.")}>
        <Facts
          facts={[
            [tr("Email"), session?.email], [tr("Industry"), c.industry_type], [tr("Organization"), c.organization_type],
            [tr("Team size"), c.company_size && tr("{0} people", c.company_size)], [tr("Founded"), c.founded_year],
            [tr("Website"), isWebsite(c.website) ? <a key="site" href={c.website} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center break-all text-primary hover:underline">{c.website.replace(/^https?:\/\//i, "")}</a> : c.website],
          ]}
        />
      </ProfileSection>
      <ProfileSection icon={EyeIcon} tone={1} title={tr("About")} href={edit("about")} empty={c.description || c.vision ? undefined : tr("Tell candidates what it's like to work with you.")}>
        <div className="max-w-3xl space-y-5 leading-relaxed">
          {c.description && <p className="whitespace-pre-line">{tr(c.description)}</p>}
          {c.vision && <div><h3 className="font-semibold">{tr("Vision")}</h3><p className="mt-1 whitespace-pre-line">{c.vision}</p></div>}
        </div>
      </ProfileSection>
      <ProfileSection icon={UserIcon} tone={2} title={tr("Contact person")} href={edit("contact")} empty={contact ? undefined : tr("Add the person who handles hiring.")}>
        <Facts facts={[[tr("Name"), c.hr_name], [tr("Position"), c.hr_position], [tr("Phone"), c.hr_phone], [tr("Address"), c.hr_address]]} />
        {c.hr_bio && <p className="mt-5 max-w-3xl leading-relaxed whitespace-pre-line">{c.hr_bio}</p>}
      </ProfileSection>
      <ProfileSection icon={FileTextIcon} tone={3} title={tr("Documents")} href={edit("documents")}>
        <p className="text-muted-foreground">{tr("These help us verify your company. Candidates don't see them.")}</p>
        <ul className="mt-2 divide-y">
          <Document label={tr("PAN")} number={c.pan_number} added={c.hasPanDocument} />
          <Document label={tr("Company registration")} number={c.company_registration_number} added={c.hasRegistrationDocument} />
        </ul>
      </ProfileSection>
    </div>
  );
}

export default function ProfilePage() {
  return <Suspense fallback={<Loading />}><Profile /></Suspense>;
}
