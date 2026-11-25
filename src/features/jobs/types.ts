/** Fields the public UI may show. Account details from the API are left out on purpose. */
export type Job = {
  slug: string;
  title: string;
  company: string;
  companyLogo: string | null;
  image: string | null;
  location: string;
  industry: string;
  workType: string;
  workStyle: string;
  salary: string;
  skills: string[];
  postedAt: string | null;
  searchText: string;
};

export type JobDetail = Job & {
  description: string;
  requirements: string;
  /** As the employer formatted it, when that's tidy enough to show. */
  descriptionHtml: string | null;
  requirementsHtml: string | null;
  experience: string;
  vacancies: number | null;
  deadline: string | null;
  videoRequired: boolean;
  minSalary: number | null;
  maxSalary: number | null;
  employer: { about: string; website: string | null; address: string };
};
