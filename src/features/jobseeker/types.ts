import type { Job, JobDetail } from "@/features/jobs/types";

export type MyJob = Job & { saved: boolean; applied: boolean };
export type MyJobDetail = JobDetail & { saved: boolean; applied: boolean };

export type Me = { name: string; email: string; photo: string | null };

export type Application = { id: number; slug: string | null; title: string; company: string; location: string; image: string | null; status: string; appliedAt: string | null };
export type Match = { job: MyJob; score: number; parts: { label: string; value: number }[] };
/** `id` is empty when the API leaves it out; `key` is always there and unique in its list. */
export type Notice = { id: string; key: string; title: string; message: string; read: boolean; at: string | null; href: string | null };
export type Video = { id: number; title: string; url: string | null; seconds: number | null; primary: boolean };
export type Entry = { id: number; title: string; detail: string; note: string };
export type Referral = { code: string; link: string; total: number; people: { name: string; at: string | null }[] };
export type Preference = { key: string; label: string; on: boolean };

export type Profile = Me & {
  phone: string;
  bio: string;
  dob: string;
  gender: string;
  place: string;
  skills: string[];
  titles: string[];
  workTypes: string[];
  experience: Entry[];
  education: Entry[];
  languages: Entry[];
  strength: number;
};
