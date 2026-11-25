"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { WORK_STYLES, WORK_TYPES } from "@/features/jobs/format";
import { CheckField, Pills, SelectField, TextField } from "@/features/profile/components/fields";
import { FileField } from "@/features/profile/components/file-field";
import { TagInput } from "@/features/profile/components/tag-input";
import type { Option } from "@/features/profile/types";
import { RichEditor } from "@/features/rich-text/rich-editor";
import { saveJob } from "../actions";
import { checkJob } from "../validation";
import type { JobFormData, Subscription } from "../types";
import { useT } from "#i18n";

const options = (map: Record<string, string>) => Object.entries(map).map(([value, label]) => ({ value, label }));

const BLANK: JobFormData = {
  title: "", description: "", requirements: "", location: "", industry: "", workType: "full_time", workStyle: "onsite", workDate: "",
  salaryKind: "negotiable", min: "", max: "", experience: "", skills: [], vacancies: "1", startDate: "", video: false, subscription: "",
};

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  const tr = useT();
  return (
    <section className="rounded-3xl border bg-card p-5 shadow-soft sm:p-6 lg:p-8">
      <h2 className="mb-5 font-heading text-xl font-bold tracking-tight sm:mb-6 sm:text-2xl">{tr(title)}</h2>
      <div className="space-y-6">{children}</div>
    </section>
  );
}

export function JobForm({ slug = null, initial, industries, plans, minimumSalary }: {
  slug?: string | null;
  initial?: JobFormData;
  industries: Option[];
  plans: Subscription[];
  minimumSalary: number;
}) {
  const tr = useT();
  const isNew = slug === null;
  const [data, setData] = useState<JobFormData>(initial ?? { ...BLANK, subscription: plans[0] ? String(plans[0].id) : "" });
  const [image, setImage] = useState<{ file: File | null; error?: string }>({ file: null });
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [message, setMessage] = useState<string>();
  const [pending, start] = useTransition();
  const form = useRef<HTMLFormElement>(null);

  const set = (patch: Partial<JobFormData>) => {
    setData((d) => ({ ...d, ...patch }));
    setErrors((e) => ({ ...e, ...Object.fromEntries(Object.keys(patch).map((key) => [key, undefined])) }));
  };
  const field = (name: "title" | "location" | "vacancies" | "experience" | "min" | "max" | "workDate" | "startDate") => ({
    id: name, value: data[name], error: errors[name], onChange: (e: React.ChangeEvent<HTMLInputElement>) => set({ [name]: e.target.value }),
  });
  const show = (found: Record<string, string | undefined>) => {
    setErrors(found);
    setMessage(tr("Check the highlighted fields."));
    // After the messages render, so the first one can be reached.
    requestAnimationFrame(() => {
      const first = form.current?.querySelector<HTMLElement>("[aria-invalid=true], [data-error=true]");
      first?.focus();
      first?.scrollIntoView({ block: "center" });
    });
  };

  function submit() {
    const found: Record<string, string | undefined> = checkJob({ ...data, title: data.title.trim(), location: data.location.trim() }, minimumSalary, isNew);
    if (image.error) found.job_image = image.error;
    else if (isNew && !image.file) found.job_image = tr("Add a photo for this job.");
    if (Object.keys(found).length > 0) return show(found);
    setMessage(undefined);
    start(async () => {
      const upload = new FormData();
      if (image.file) upload.set("job_image", image.file);
      const result = await saveJob(slug, data, initial ?? null, upload);
      if (!result || result.ok) return;
      if (result.errors) show(result.errors);
      if (result.expired) setMessage(tr("Your session has ended. Log in again in another tab, then try again here."));
      else if (result.message) setMessage(result.message);
    });
  }

  const names = industries.map((i) => i.name);
  const industryOptions = data.industry && !names.includes(data.industry) ? [data.industry, ...names] : names;
  const error = (name: string) => errors[name] && <p data-error="true" tabIndex={-1} className="mt-2 text-sm text-destructive">{tr(errors[name])}</p>;

  return (
    <form ref={form} noValidate onSubmit={(e) => { e.preventDefault(); submit(); }} className="space-y-6">
      <Part title={tr("The job")}>
        <TextField {...field("title")} label={tr("Job title")} maxLength={200} placeholder={tr("Barista")} />
        <div>
          <FileField id="job_image" label={tr("Job photo")} hint={tr("A real photo of the work or place. JPG, PNG or WebP.")} kind="image" maxSide={1600} file={image.file} saved={!isNew} error={errors.job_image}
            onChange={(file, problem) => { setImage({ file, error: problem }); setErrors((e) => ({ ...e, job_image: problem })); }} />
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <SelectField id="industry" label={tr("Industry")} placeholder={tr("Choose an industry")} options={industryOptions} value={data.industry} error={errors.industry} onChange={(e) => set({ industry: e.target.value })} />
          <TextField {...field("location")} label={tr("Location")} maxLength={150} placeholder={tr("Baneshwor, Kathmandu")} />
        </div>
        <Pills legend={tr("Job type")} name="workType" options={options(WORK_TYPES)} value={[data.workType]} onChange={([v]) => set({ workType: v })} />
        {data.workType === "one_day" && <TextField {...field("workDate")} type="date" label={tr("Day of work")} />}
        <Pills legend={tr("Workplace")} name="workStyle" options={options(WORK_STYLES)} value={[data.workStyle]} onChange={([v]) => set({ workStyle: v })} />
      </Part>

      <Part title={tr("Pay")}>
        <Pills legend={tr("Salary")} name="salaryKind" options={[{ value: "negotiable", label: tr("Negotiable") }, { value: "fixed", label: tr("Fixed") }, { value: "range", label: tr("Range") }]} value={[data.salaryKind]} onChange={([v]) => set({ salaryKind: v as JobFormData["salaryKind"] })} />
        {data.salaryKind !== "negotiable" && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <TextField {...field("min")} label={data.salaryKind === "fixed" ? tr("Pay (NPR)") : tr("Lowest pay (NPR)")} inputMode="numeric" hint={data.workType === "full_time" && minimumSalary > 0 ? tr("Full-time jobs pay at least NPR {0}.", minimumSalary.toLocaleString("en-IN")) : undefined} />
            {data.salaryKind === "range" && <TextField {...field("max")} label={tr("Highest pay (NPR)")} inputMode="numeric" />}
          </div>
        )}
      </Part>

      <Part title={tr("What you need")}>
        <RichEditor id="description" label={tr("Description")} rows={8} value={data.description} error={errors.description} onChange={(description) => set({ description })} placeholder={tr("What the work is, the hours, and what you offer.")} />
        <RichEditor id="requirements" label={tr("Requirements (optional)")} rows={5} value={data.requirements} error={errors.requirements} onChange={(requirements) => set({ requirements })} placeholder={tr("What you're looking for. A list works well.")} />
        <div>
          <TagInput id="skills" kind="skills" label={tr("Skills")} max={20} value={data.skills} onChange={(skills) => set({ skills })} placeholder={tr("Type a skill and press Enter")} />
          {error("skills")}
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          <TextField {...field("vacancies")} label={tr("Openings")} inputMode="numeric" maxLength={4} />
          <TextField {...field("experience")} label={tr("Experience (optional)")} maxLength={100} placeholder={tr("1-2 years")} />
          <TextField {...field("startDate")} label={tr("Start date (optional)")} type="date" />
        </div>
        <CheckField id="video" label={tr("Ask candidates for a video")} checked={data.video} onChange={(video) => set({ video })} />
      </Part>

      {isNew && (
        <Part title={tr("Plan")}>
          <fieldset>
            <legend className="sr-only">{tr("Plan to post with")}</legend>
            <div className="space-y-3">
              {plans.map((plan) => (
                <label key={plan.id} className="flex cursor-pointer flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl border p-4 has-checked:border-primary has-checked:bg-primary-50 has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
                  <input type="radio" name="subscription" checked={data.subscription === String(plan.id)} onChange={() => set({ subscription: String(plan.id) })} className="size-5 shrink-0 accent-primary" />
                  <span className="min-w-0 flex-1 font-semibold break-words">{plan.name}</span>
                  <span className="text-sm text-muted-foreground max-sm:w-full max-sm:pl-9 sm:text-right">{tr("{0} {1} left{2}", plan.left, plan.left === 1 ? "post" : "posts", plan.days ? tr(", live {0} days", plan.days) : "")}</span>
                </label>
              ))}
            </div>
            {error("subscription")}
          </fieldset>
        </Part>
      )}

      {message && <p role="alert" className="rounded-2xl bg-destructive/10 px-5 py-4 text-destructive">{tr(message)}</p>}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Button type="submit" size="xl" variant="accent" className="h-13 px-8" disabled={pending}>{pending ? tr("Saving…") : isNew ? tr("Post job") : tr("Save changes")}</Button>
        <Button asChild size="xl" variant="outline" className="h-13"><Link href={slug ? `/employer/job/${slug}` : "/employer/jobs"}>{tr("Cancel")}</Link></Button>
      </div>
    </form>
  );
}
