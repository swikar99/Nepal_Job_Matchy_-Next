export type JobState = "live" | "review" | "rejected" | "closed" | "expired" | "off";

export type PostedJob = {
  id: number;
  slug: string;
  title: string;
  company: string;
  companyLogo: string | null;
  image: string | null;
  location: string;
  workType: string;
  workStyle: string;
  salary: string;
  state: JobState;
  applicants: number;
  views: number;
  postedAt: string | null;
  expiresAt: string | null;
};

export type Applicant = {
  id: number;
  name: string;
  email: string;
  phone: string;
  photo: string | null;
  headline: string;
  experience: string[];
  education: string[];
  languages: string[];
  place: string;
  bio: string;
  skills: string[];
  status: string;
  jobTitle: string;
  jobSlug: string | null;
  appliedAt: string | null;
  videoUrl: string | null;
  coverLetter: string;
  score: number | null;
  /** The bookmark's own id, which removing it needs. */
  savedId: number | null;
};

export type Subscription = {
  id: number;
  name: string;
  state: "active" | "waiting" | "ended";
  allowed: number;
  used: number;
  left: number;
  days: number | null;
  expiresAt: string | null;
  createdAt: string | null;
};

export type JobFormData = {
  title: string;
  description: string;
  requirements: string;
  location: string;
  industry: string;
  workType: string;
  workStyle: string;
  workDate: string;
  salaryKind: "negotiable" | "fixed" | "range";
  min: string;
  max: string;
  experience: string;
  skills: string[];
  vacancies: string;
  startDate: string;
  video: boolean;
  subscription: string;
};
