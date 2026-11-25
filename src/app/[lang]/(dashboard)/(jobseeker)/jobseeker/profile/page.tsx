import { Suspense } from "react";
import { BriefcaseIcon, GraduationCapIcon, LanguagesIcon, MapPinIcon, SparklesIcon, UserIcon, VideoIcon } from "lucide-react";
import { formatDate } from "@/features/jobs/format";
import { EntryList } from "@/features/jobseeker/components/entry-list";
import { Avatar } from "@/components/dashboard/avatar";
import { Card, Loading, SectionTitle, Unavailable } from "@/features/jobseeker/components/ui";
import { VideoList } from "@/features/jobseeker/components/video-list";
import { VideoUpload } from "@/features/jobseeker/components/video-upload";
import { Facts, ProfileHeader, ProfileSection } from "@/features/profile/components/profile-view";
import { loadProfile, loadVideos } from "@/features/jobseeker/queries";
import { useT } from "#i18n";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Profile" });

const edit = (step: string) => `/jobseeker/profile/edit?step=${step}`;

const Tags = ({ label, items }: { label: string; items: string[] }) => {
  const tr = useT();
  return items.length > 0 && (
    <div><h3 className="mb-2 text-sm text-muted-foreground">{tr(label)}</h3><ul className="flex flex-wrap gap-2">{items.map((i) => <li key={i} className="max-w-full rounded-full bg-primary-50 px-3.5 py-1.5 font-medium text-primary">{tr(i)}</li>)}</ul></div>
  );
};

async function Profile() {
  const tr = await getT();
  const [p, videos] = await Promise.all([loadProfile(), loadVideos()]);
  if (!p) return <Unavailable what={tr("Your profile details")} />;
  const facts: [string, string][] = ([
    [tr("Email"), p.email], [tr("Phone"), p.phone], [tr("Location"), p.place],
    [tr("Date of birth"), /^\d{4}-\d{2}-\d{2}/.test(p.dob) ? formatDate(p.dob) : ""], [tr("Gender"), p.gender.replace(/^./, (c) => c.toUpperCase())],
  ] as [string, string][]).filter(([, value]) => value);

  return (
    <div className="space-y-6">
      <ProfileHeader
        name={p.name || "Your profile"}
        lead={p.titles.join(", ")}
        strength={p.strength}
        picture={<span className="rounded-full bg-white/15 p-1.5"><Avatar name={p.name || p.email} photo={p.photo} size={112} /></span>}
      />

      <ProfileSection icon={UserIcon} tone={0} title={tr("About")} href={edit("about")} empty={p.bio || facts.length > 0 ? undefined : tr("Add a photo and a few words about you.")}>
        {p.bio && <p className="max-w-3xl leading-relaxed whitespace-pre-line">{p.bio}</p>}
        <div className="mt-5"><Facts facts={facts} /></div>
      </ProfileSection>
      <ProfileSection icon={MapPinIcon} tone={1} title={tr("Location")} href={edit("location")} empty={p.place ? undefined : tr("Add where you live to see jobs nearby.")}><p>{p.place}</p></ProfileSection>
      <ProfileSection icon={SparklesIcon} tone={2} title={tr("Skills and preferences")} href={edit("skills")} empty={p.skills.length + p.titles.length + p.workTypes.length > 0 ? undefined : tr("Add skills so we can match you.")}>
        <div className="space-y-5"><Tags label={tr("Skills")} items={p.skills} /><Tags label={tr("Jobs you want")} items={p.titles} /><Tags label={tr("Work you're open to")} items={p.workTypes} /></div>
      </ProfileSection>
      <Card>
        <SectionTitle icon={VideoIcon} tone={3}>{tr("Video resume")}</SectionTitle>
        <p className="mt-2 mb-5 text-muted-foreground">{tr("Employers see one of these when you apply.")}</p>
        {!videos ? <p className="text-muted-foreground">{tr("Your videos aren't loading right now.")}</p> : (
          <div className="space-y-6">
            {videos.videos.length > 0 && <VideoList videos={videos.videos} />}
            {videos.videos.length < videos.max ? (
              <details open={videos.videos.length === 0} className="rounded-2xl border p-3 sm:p-5"><summary className="flex min-h-11 cursor-pointer items-center font-semibold">{tr("Upload a video")}</summary><div className="mt-4"><VideoUpload /></div></details>
            ) : <p className="text-muted-foreground">{tr("You have {0} videos, the most allowed. Remove one to add another.", videos.max)}</p>}
          </div>
        )}
      </Card>
      <ProfileSection icon={BriefcaseIcon} tone={3} title={tr("Experience")} href={edit("experience")} add empty={p.experience.length > 0 ? undefined : tr("Add the jobs you've had.")}><EntryList kind="experience" entries={p.experience} /></ProfileSection>
      <ProfileSection icon={GraduationCapIcon} tone={4} title={tr("Education")} href={edit("education")} add empty={p.education.length > 0 ? undefined : tr("Add what you've studied.")}><EntryList kind="education" entries={p.education} /></ProfileSection>
      <ProfileSection icon={LanguagesIcon} tone={5} title={tr("Languages")} href={edit("languages")} add empty={p.languages.length > 0 ? undefined : tr("Add the languages you speak.")}><EntryList kind="language" entries={p.languages} /></ProfileSection>
    </div>
  );
}

// The boundary belongs to the page, so moving between dashboard pages never waits.
export default function ProfilePage() {
  return <Suspense fallback={<Loading />}><Profile /></Suspense>;
}
