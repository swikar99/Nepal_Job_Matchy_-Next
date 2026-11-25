"use client";

import { useEffect, useState } from "react";
import { CheckIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { addEducation, addExperience, addLanguage, saveAbout, saveLocation, saveNoExperience, saveSkills } from "../actions";
import { DEGREES, EMPLOYMENT_TYPES, GENDERS, MAX_EXPERIENCES, PROFICIENCY, WORK_TYPE_OPTIONS } from "../options";
import { jobseekerStrength } from "../strength";
import type { Education, Errors, Experience, JobseekerSetupData, Language, Option, SaveResult } from "../types";
import { checkBirthDate, checkEducation, checkExperience, checkPhone, cleanErrors } from "../validation";
import { CheckField, Pills, SelectField, TextAreaField, TextField } from "./fields";
import { FileField } from "./file-field";
import { SetupFlow, type SetupStep } from "./setup-flow";
import { TagInput } from "./tag-input";
import { useT } from "#i18n";

const NO_EXPERIENCE: Experience = { job_title: "", company_name: "", employment_type: "full_time", industry: "", location: "", start_date: "", end_date: "", is_current: false, description: "" };
const NO_EDUCATION: Education = { degree: "", field_of_study: "", institution: "", start_year: "", graduation_year: "", is_current: false };
const NO_LANGUAGE: Language = { language: "", proficiency: 3 };

/** Options that depend on a chosen parent, such as a province's districts. */
function useChildren(kind: "districts" | "municipalities", parent: string) {
  const [loaded, setLoaded] = useState<{ parent: string; options: Option[] }>({ parent: "", options: [] });
  useEffect(() => {
    if (!parent) return;
    const controller = new AbortController();
    fetch(`/api/lookups/${kind}?parent=${encodeURIComponent(parent)}`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : []))
      .then((options: Option[]) => setLoaded({ parent, options }))
      .catch(() => {});
    return () => controller.abort();
  }, [kind, parent]);
  return loaded.parent === parent ? loaded.options : [];
}

function Added({ title, items }: { title: string; items: string[] }) {
  const tr = useT();
  if (items.length === 0) return null;
  return (
    <ul aria-label={tr(title)} className="space-y-2">
      {items.map((item, i) => (
        <li key={`${item}-${i}`} className="flex items-center gap-3 rounded-xl bg-primary-50 px-4 py-3 font-medium text-primary">
          <CheckIcon aria-hidden className="size-4 shrink-0" /> <span className="min-w-0 break-words">{item}</span>
        </li>
      ))}
    </ul>
  );
}

const AddAnother = ({ label, onClick }: { label: string; onClick: () => void }) => {
  const tr = useT();
  return (
  <Button type="button" variant="outline" size="lg" onClick={onClick} className="h-11 self-start rounded-xl px-4"><PlusIcon aria-hidden /> {tr(label)}</Button>
);
};

export function JobseekerSetup({ initial, provinces, industries, startAt, done }: {
  initial: JobseekerSetupData;
  provinces: Option[];
  industries: Option[];
  startAt?: number;
  done?: { href: string; action: string };
}) {
  const tr = useT();
  const [saved, setSaved] = useState(initial);
  const [about, setAbout] = useState({ full_name: initial.full_name, phone: initial.phone, dob: initial.dob, gender: initial.gender, bio: initial.bio });
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoError, setPhotoError] = useState<string>();
  const [place, setPlace] = useState({ province: initial.province, district: initial.district, municipality: initial.municipality, area: initial.area });
  const [work, setWork] = useState({ skills: initial.skills, titles: initial.titles, workTypes: initial.workTypes });
  const [experience, setExperience] = useState(NO_EXPERIENCE);
  const [noExperience, setNoExperience] = useState(false);
  const [education, setEducation] = useState(NO_EDUCATION);
  const [language, setLanguage] = useState(NO_LANGUAGE);
  const districts = useChildren("districts", place.province);
  const municipalities = useChildren("municipalities", place.district);

  const same = <T extends object>(a: T, b: JobseekerSetupData) =>
    (Object.keys(a) as (keyof T & keyof JobseekerSetupData)[]).every((key) => JSON.stringify(a[key]) === JSON.stringify(b[key]));

  const experienceStarted = JSON.stringify(experience) !== JSON.stringify(NO_EXPERIENCE);
  const educationStarted = JSON.stringify(education) !== JSON.stringify(NO_EDUCATION);
  const atLimit = saved.experiences.length >= MAX_EXPERIENCES;

  const keepExperience = () => {
    if (noExperience) return;
    setSaved((s) => ({ ...s, experiences: [...s.experiences, `${experience.job_title.trim()}, ${experience.company_name.trim()}`] }));
    setExperience(NO_EXPERIENCE);
  };
  const keepEducation = () => {
    setSaved((s) => ({ ...s, educations: [...s.educations, `${education.degree}, ${education.institution.trim()}`] }));
    setEducation(NO_EDUCATION);
  };
  const keepLanguage = () => {
    setSaved((s) => ({ ...s, languages: [...s.languages, language.language.trim()] }));
    setLanguage(NO_LANGUAGE);
  };
  /** Runs the same checks as the server before adding another entry. */
  const checked = (errors: Errors, save: () => Promise<SaveResult>) => async (): Promise<SaveResult> =>
    Object.keys(errors).length > 0 ? { ok: false, errors } : save();

  const steps: SetupStep[] = [
    {
      label: tr("You"),
      title: tr("Tell employers about you"),
      lead: tr("Your account is ready. A fuller profile gets better matches."),
      empty: !photo && same(about, saved),
      check: () => cleanErrors({ phone: about.phone ? checkPhone(about.phone) : undefined, dob: checkBirthDate(about.dob, new Date()), profile_picture: photoError }),
      save: () => {
        const form = new FormData();
        for (const [key, value] of Object.entries(about)) form.set(key, value);
        if (photo) form.set("profile_picture", photo);
        return saveAbout(form);
      },
      saved: () => {
        setSaved((s) => ({ ...s, ...about, hasPhoto: s.hasPhoto || Boolean(photo) }));
        setPhoto(null);
      },
      body: (errors) => (
        <>
          <FileField id="profile_picture" label={tr("Profile photo")} hint={tr("A clear photo of your face")} kind="image" round file={photo} saved={saved.hasPhoto}
            error={photoError ?? errors.profile_picture} onChange={(file, problem) => { setPhoto(file); setPhotoError(problem); }} />
          {!initial.full_name && <TextField id="full_name" label={tr("Full name")} autoComplete="name" value={about.full_name} error={errors.full_name} onChange={(e) => setAbout({ ...about, full_name: e.target.value })} />}
          {!initial.phone && <TextField id="phone" label={tr("Phone number")} type="tel" inputMode="numeric" autoComplete="tel-national" hint={tr("10 digits, without +977")} value={about.phone} error={errors.phone}
            onChange={(e) => setAbout({ ...about, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })} />}
          <TextField id="dob" label={tr("Date of birth")} type="date" autoComplete="bday" value={about.dob} error={errors.dob} onChange={(e) => setAbout({ ...about, dob: e.target.value })} />
          <Pills legend={tr("Gender")} name="gender" options={GENDERS.map((g) => ({ value: g, label: g }))} value={about.gender ? [about.gender] : []} onChange={([gender]) => setAbout({ ...about, gender })} />
          <TextAreaField id="bio" label={tr("About you")} maxLength={2000} placeholder={tr("What you're good at and the work you want")} value={about.bio} error={errors.bio} onChange={(e) => setAbout({ ...about, bio: e.target.value })} />
        </>
      ),
    },
    {
      label: tr("Location"),
      title: tr("Where are you based?"),
      lead: tr("We use this to find jobs near you."),
      empty: same(place, saved),
      save: () => saveLocation(place),
      saved: () => setSaved((s) => ({ ...s, ...place })),
      body: (errors) => (
        <>
          <SelectField id="province" label={tr("Province")} placeholder={tr("Choose a province")} options={provinces} value={place.province} error={errors.province}
            onChange={(e) => setPlace({ ...place, province: e.target.value, district: "", municipality: "" })} />
          <SelectField id="district" label={tr("District")} placeholder={tr("Choose a district")} options={districts} value={place.district} error={errors.district} disabled={!place.province}
            onChange={(e) => setPlace({ ...place, district: e.target.value, municipality: "" })} />
          <SelectField id="municipality" label={tr("City or municipality")} placeholder={tr("Choose a municipality")} options={municipalities} value={place.municipality} error={errors.municipality} disabled={!place.district}
            onChange={(e) => setPlace({ ...place, municipality: e.target.value })} />
          <TextField id="area" label={tr("Area or tole")} placeholder={tr("Baneshwor")} value={place.area} error={errors.area} onChange={(e) => setPlace({ ...place, area: e.target.value })} />
        </>
      ),
    },
    {
      label: tr("Skills"),
      title: tr("What can you do?"),
      lead: tr("Skills and preferences drive your matches."),
      empty: same(work, saved),
      save: () => saveSkills(work),
      saved: () => setSaved((s) => ({ ...s, ...work })),
      body: () => (
        <>
          <TagInput id="skills" label={tr("Skills")} hint={tr("Press Enter after each one")} kind="skills" max={30} placeholder={tr("Cooking, Excel, driving")} value={work.skills} onChange={(skills) => setWork({ ...work, skills })} />
          <TagInput id="current_job_title" label={tr("Jobs you want")} hint={tr("Add as many as you like")} kind="positions" max={10} placeholder={tr("Waiter, teacher")} value={work.titles} onChange={(titles) => setWork({ ...work, titles })} />
          <Pills legend={tr("Work you're open to")} name="work-types" multiple options={WORK_TYPE_OPTIONS} value={work.workTypes} onChange={(workTypes) => setWork({ ...work, workTypes })} />
        </>
      ),
    },
    {
      label: tr("Experience"),
      title: tr("Where have you worked?"),
      lead: tr("Any job counts, including part-time and family work."),
      empty: noExperience ? false : !experienceStarted,
      check: () => (noExperience ? {} : checkExperience(experience)),
      save: () => (noExperience ? saveNoExperience() : addExperience(experience)),
      saved: keepExperience,
      body: (errors, saveNow) => (
        <>
          <Added title={tr("Experience added")} items={saved.experiences} />
          {saved.experiences.length === 0 && <CheckField id="no-experience" label={tr("I don't have work experience yet")} checked={noExperience} onChange={setNoExperience} />}
          {atLimit && <p className="text-muted-foreground">{tr("You've added the most allowed ({0}).", MAX_EXPERIENCES)}</p>}
          {!noExperience && !atLimit && (
            <>
              <TextField id="job_title" label={tr("Job title")} maxLength={100} value={experience.job_title} error={errors.job_title} onChange={(e) => setExperience({ ...experience, job_title: e.target.value })} />
              <TextField id="company_name" label={tr("Company")} autoComplete="organization" value={experience.company_name} error={errors.company_name} onChange={(e) => setExperience({ ...experience, company_name: e.target.value })} />
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <SelectField id="employment_type" label={tr("Type")} options={EMPLOYMENT_TYPES} value={experience.employment_type} onChange={(e) => setExperience({ ...experience, employment_type: e.target.value })} />
                <TextField id="location" label={tr("Place (optional)")} maxLength={100} value={experience.location} error={errors.location} onChange={(e) => setExperience({ ...experience, location: e.target.value })} />
                <TextField id="start_date" label={tr("Start date")} type="date" value={experience.start_date} error={errors.start_date} onChange={(e) => setExperience({ ...experience, start_date: e.target.value })} />
                <TextField id="end_date" label={tr("End date")} type="date" disabled={experience.is_current} value={experience.end_date} error={errors.end_date} onChange={(e) => setExperience({ ...experience, end_date: e.target.value })} />
              </div>
              <CheckField id="is_current" label={tr("I still work here")} checked={experience.is_current} onChange={(is_current) => setExperience({ ...experience, is_current, end_date: "" })} />
              <SelectField id="industry" label={tr("Industry (optional)")} placeholder={tr("Choose an industry")} options={industries.map((i) => i.name)} value={experience.industry} error={errors.industry} onChange={(e) => setExperience({ ...experience, industry: e.target.value })} />
              <TextAreaField id="description" label={tr("What you did (optional)")} maxLength={2000} value={experience.description} error={errors.description} onChange={(e) => setExperience({ ...experience, description: e.target.value })} />
              {experienceStarted && <AddAnother label={tr("Save and add another")} onClick={() => saveNow(checked(checkExperience(experience), () => addExperience(experience)))} />}
            </>
          )}
        </>
      ),
    },
    {
      label: tr("Education"),
      title: tr("What have you studied?"),
      lead: tr("Add your highest level first."),
      empty: !educationStarted,
      check: () => checkEducation(education),
      save: () => addEducation(education),
      saved: keepEducation,
      body: (errors, saveNow) => (
        <>
          <Added title={tr("Education added")} items={saved.educations} />
          <SelectField id="degree" label={tr("Level")} placeholder={tr("Choose a level")} options={DEGREES} value={education.degree} error={errors.degree} onChange={(e) => setEducation({ ...education, degree: e.target.value })} />
          <TextField id="field_of_study" label={tr("Field of study")} placeholder={tr("Hotel management")} value={education.field_of_study} error={errors.field_of_study} onChange={(e) => setEducation({ ...education, field_of_study: e.target.value })} />
          <TextField id="institution" label={tr("School or college")} value={education.institution} error={errors.institution} onChange={(e) => setEducation({ ...education, institution: e.target.value })} />
          <div className="grid grid-cols-2 gap-3 sm:gap-5">
            <TextField id="start_year" label={tr("Start year")} inputMode="numeric" maxLength={4} placeholder="2019" value={education.start_year} error={errors.start_year} onChange={(e) => setEducation({ ...education, start_year: e.target.value.replace(/\D/g, "") })} />
            <TextField id="graduation_year" label={tr("End year")} inputMode="numeric" maxLength={4} placeholder="2023" disabled={education.is_current} value={education.graduation_year} error={errors.graduation_year} onChange={(e) => setEducation({ ...education, graduation_year: e.target.value.replace(/\D/g, "") })} />
          </div>
          <CheckField id="studying" label={tr("I still study here")} checked={education.is_current} onChange={(is_current) => setEducation({ ...education, is_current, graduation_year: "" })} />
          {educationStarted && <AddAnother label={tr("Save and add another")} onClick={() => saveNow(checked(checkEducation(education), () => addEducation(education)))} />}
        </>
      ),
    },
    {
      label: tr("Languages"),
      title: tr("Which languages do you speak?"),
      lead: tr("Many employers look for this."),
      empty: !language.language.trim(),
      save: () => addLanguage(language),
      saved: keepLanguage,
      body: (errors, saveNow) => (
        <>
          <Added title={tr("Languages added")} items={saved.languages} />
          <TextField id="language" label={tr("Language")} placeholder={tr("Nepali")} maxLength={50} value={language.language} error={errors.language} onChange={(e) => setLanguage({ ...language, language: e.target.value })} />
          <Pills legend={tr("How well?")} name="proficiency" options={PROFICIENCY.map((label, i) => ({ value: String(i + 1), label }))} value={[String(language.proficiency)]} onChange={([level]) => setLanguage({ ...language, proficiency: Number(level) })} />
          {language.language.trim() && <AddAnother label={tr("Save and add another")} onClick={() => saveNow(() => addLanguage(language))} />}
        </>
      ),
    },
  ];

  const strength = jobseekerStrength(saved);
  return (
    <SetupFlow
      steps={steps}
      startAt={startAt}
      strength={strength}
      loginHref="/jobseeker-login?next=/jobseeker-register/profile"
      done={{
        title: strength === 100 ? tr("Your profile is complete") : tr("You're ready to match"),
        lead: strength === 100 ? tr("Employers can see the whole you.") : tr("You can add the rest any time."),
        href: done?.href ?? "/jobseeker/jobs",
        action: done?.action ?? tr("Browse jobs"),
      }}
    />
  );
}
