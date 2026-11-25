"use client";

import { useState } from "react";
import { saveCompany, saveContact } from "../actions";
import { ORGANIZATION_TYPES, TEAM_SIZES } from "../options";
import { employerStrength } from "../strength";
import type { EmployerSetupData, Option, SaveResult } from "../types";
import { checkPhone, checkWebsite, cleanErrors } from "../validation";
import { SelectField, TextAreaField, TextField } from "./fields";
import { FileField } from "./file-field";
import { SetupFlow, type SetupStep } from "./setup-flow";
import { useT } from "#i18n";

const toForm = (data: Record<string, string | File | null>) => {
  const form = new FormData();
  for (const [key, value] of Object.entries(data)) if (value) form.set(key, value);
  return form;
};

type Picked = { file: File | null; error?: string };
const NOTHING: Picked = { file: null };

export function EmployerSetup({ initial, industries, startAt, done, heading }: {
  heading?: "h1" | "h2";
  initial: EmployerSetupData;
  industries: Option[];
  startAt?: number;
  done?: { href: string; action: string };
}) {
  const tr = useT();
  const [saved, setSaved] = useState(initial);
  const [data, setData] = useState(initial);
  const [logo, setLogo] = useState(NOTHING);
  const [pan, setPan] = useState(NOTHING);
  const [registration, setRegistration] = useState(NOTHING);

  const set = (patch: Partial<EmployerSetupData>) => setData((d) => ({ ...d, ...patch }));
  const same = (...keys: (keyof EmployerSetupData)[]) => keys.every((key) => data[key] === saved[key]);
  const keep = (...keys: (keyof EmployerSetupData)[]) =>
    setSaved((s) => ({ ...s, ...Object.fromEntries(keys.map((key) => [key, data[key]])) }));
  const names = industries.map((i) => i.name);
  const industryOptions = data.industry_type && !names.includes(data.industry_type) ? [data.industry_type, ...names] : names;

  async function saveDocuments(): Promise<SaveResult> {
    // One file per request keeps each upload small.
    const first = await saveCompany(toForm({ pan_number: data.pan_number, company_registration_number: data.company_registration_number, pan_document: pan.file }));
    if (!first.ok || !registration.file) return first;
    return saveCompany(toForm({ company_registration_document: registration.file }));
  }

  const steps: SetupStep[] = [
    {
      label: tr("Company"),
      title: tr("Set up your company"),
      lead: tr("{0} is ready. Candidates trust a complete profile.", initial.full_name || tr("Your account")),
      empty: !logo.file && same("full_name", "industry_type", "organization_type", "company_size", "founded_year", "website"),
      check: () => cleanErrors({
        logo: logo.error,
        website: checkWebsite(data.website),
        founded_year: !data.founded_year || /^(19|20)\d{2}$/.test(data.founded_year) ? undefined : tr("Enter a year like 2015."),
      }),
      save: () => saveCompany(toForm({
        full_name: initial.full_name ? "" : data.full_name, industry_type: data.industry_type, organization_type: data.organization_type, company_size: data.company_size,
        founded_year: data.founded_year, website: data.website, logo: logo.file,
      })),
      saved: () => {
        keep("full_name", "industry_type", "organization_type", "company_size", "founded_year", "website");
        if (logo.file) setSaved((s) => ({ ...s, hasLogo: true }));
        setLogo(NOTHING);
      },
      body: (errors) => (
        <>
          <FileField id="logo" label={tr("Company logo")} hint={tr("Square, JPG or PNG")} kind="image" file={logo.file} saved={saved.hasLogo} error={logo.error ?? errors.logo} onChange={(file, error) => setLogo({ file, error })} />
          {!initial.full_name && <TextField id="full_name" label={tr("Company name")} autoComplete="organization" value={data.full_name} error={errors.full_name} onChange={(e) => set({ full_name: e.target.value })} />}
          <SelectField id="industry_type" label={tr("Industry")} placeholder={tr("Choose an industry")} options={industryOptions} value={data.industry_type} error={errors.industry_type} onChange={(e) => set({ industry_type: e.target.value })} />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <SelectField id="organization_type" label={tr("Organization type")} placeholder={tr("Choose a type")} options={ORGANIZATION_TYPES} value={data.organization_type} error={errors.organization_type} onChange={(e) => set({ organization_type: e.target.value })} />
            <SelectField id="company_size" label={tr("Team size")} placeholder={tr("Choose a size")} options={TEAM_SIZES} value={data.company_size} error={errors.company_size} onChange={(e) => set({ company_size: e.target.value })} />
            <TextField id="founded_year" label={tr("Founded")} inputMode="numeric" maxLength={4} placeholder="2015" value={data.founded_year} error={errors.founded_year} onChange={(e) => set({ founded_year: e.target.value.replace(/\D/g, "") })} />
            <TextField id="website" label={tr("Website")} inputMode="url" autoComplete="url" placeholder={tr("www.company.com")} value={data.website} error={errors.website} onChange={(e) => set({ website: e.target.value })} />
          </div>
        </>
      ),
    },
    {
      label: tr("About"),
      title: tr("What's it like to work with you?"),
      lead: tr("This appears on every job you post."),
      empty: same("description", "vision"),
      save: () => saveCompany(toForm({ description: data.description, vision: data.vision })),
      saved: () => keep("description", "vision"),
      body: (errors) => (
        <>
          <TextAreaField id="description" label={tr("About the company")} rows={6} maxLength={5000} value={data.description} error={errors.description} onChange={(e) => set({ description: e.target.value })} />
          <TextAreaField id="vision" label={tr("Vision (optional)")} maxLength={2000} value={data.vision} error={errors.vision} onChange={(e) => set({ vision: e.target.value })} />
        </>
      ),
    },
    {
      label: tr("Contact"),
      title: tr("Who handles hiring?"),
      lead: tr("The person candidates will hear from."),
      empty: same("hr_name", "hr_position", "hr_phone", "hr_address", "hr_bio"),
      check: () => cleanErrors({ phone: data.hr_phone ? checkPhone(data.hr_phone) : undefined }),
      save: () => saveContact({ full_name: data.hr_name, position: data.hr_position, phone: data.hr_phone, address: data.hr_address, bio: data.hr_bio }),
      saved: () => keep("hr_name", "hr_position", "hr_phone", "hr_address", "hr_bio"),
      body: (errors) => (
        <>
          <TextField id="full_name" label={tr("Full name")} autoComplete="name" value={data.hr_name} error={errors.full_name} onChange={(e) => set({ hr_name: e.target.value })} />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <TextField id="position" label={tr("Job title")} placeholder={tr("HR Manager")} autoComplete="organization-title" value={data.hr_position} error={errors.position} onChange={(e) => set({ hr_position: e.target.value })} />
            <TextField id="phone" label={tr("Phone number")} type="tel" autoComplete="tel" placeholder={tr("98XXXXXXXX")} value={data.hr_phone} error={errors.phone} onChange={(e) => set({ hr_phone: e.target.value.replace(/[^\d+]/g, "").slice(0, 14) })} />
          </div>
          <TextField id="address" label={tr("Office address")} autoComplete="street-address" value={data.hr_address} error={errors.address} onChange={(e) => set({ hr_address: e.target.value })} />
          <TextAreaField id="bio" label={tr("Short introduction")} maxLength={2000} value={data.hr_bio} error={errors.bio} onChange={(e) => set({ hr_bio: e.target.value })} />
        </>
      ),
    },
    {
      label: tr("Documents"),
      title: tr("Verify your company"),
      lead: tr("Our team reviews these before you get a verified badge."),
      empty: !pan.file && !registration.file && same("pan_number", "company_registration_number"),
      check: () => cleanErrors({ pan_document: pan.error, company_registration_document: registration.error }),
      save: saveDocuments,
      saved: () => {
        keep("pan_number", "company_registration_number");
        setSaved((s) => ({ ...s, hasPanDocument: s.hasPanDocument || Boolean(pan.file), hasRegistrationDocument: s.hasRegistrationDocument || Boolean(registration.file) }));
        setPan(NOTHING);
        setRegistration(NOTHING);
      },
      body: (errors) => (
        <>
          <TextField id="pan_number" label={tr("PAN / VAT number")} value={data.pan_number} error={errors.pan_number} onChange={(e) => set({ pan_number: e.target.value })} />
          <FileField id="pan_document" label={tr("PAN document")} hint={tr("PDF, JPG or PNG, up to 4 MB")} kind="document" file={pan.file} saved={saved.hasPanDocument} error={pan.error ?? errors.pan_document} onChange={(file, error) => setPan({ file, error })} />
          <TextField id="company_registration_number" label={tr("Registration number")} value={data.company_registration_number} error={errors.company_registration_number} onChange={(e) => set({ company_registration_number: e.target.value })} />
          <FileField id="company_registration_document" label={tr("Registration document")} hint={tr("PDF, JPG or PNG, up to 4 MB")} kind="document" file={registration.file} saved={saved.hasRegistrationDocument} error={registration.error ?? errors.company_registration_document} onChange={(file, error) => setRegistration({ file, error })} />
        </>
      ),
    },
  ];

  const strength = employerStrength(saved);
  return (
    <SetupFlow
      steps={steps}
      startAt={startAt}
      heading={heading}
      strength={strength}
      loginHref="/login?next=/employer-register/profile"
      done={{
        title: strength === 100 ? tr("Your company profile is complete") : tr("Your company is set up"),
        lead: strength === 100 ? tr("You're ready to post a job.") : tr("You can add the rest any time."),
        href: done?.href ?? "/employer/overview",
        action: done?.action ?? tr("Go to dashboard"),
      }}
    />
  );
}
