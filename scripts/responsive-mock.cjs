/**
 * Test only. Preloaded into a local Next server (NODE_OPTIONS=--require) so private
 * pages can be opened without a real account. It answers private API reads with
 * made-up data, lets public reads through, and blocks every write.
 */
const real = globalThis.fetch;
const API = new URL(process.env.API_URL ?? "https://employer.jobmatchynepal.com").origin;

const LONG = "Senior Customer Relationship and Administrative Operations Coordinator (Night Shift)";
const MAIL = "a-really-long-email-address.for-testing.responsive-layouts@verylongcompanydomainname.com.np";
const COMPANY = "Himalayan International Hospitality and Trading Pvt. Ltd.";
const day = (n) => new Date(Date.now() + n * 86_400_000).toISOString();
const list = (results) => ({ count: results.length, next: null, results });
const rep = (n, make) => Array.from({ length: n }, (_, i) => make(i));
const SKILLS = ["Customer service", "Communication", "Microsoft Excel", "Supercalifragilisticexpialidocious", "Nepali typing"];
const BIO = "I am a hard-working person with experience in hotels and shops across Kathmandu. https://example.com/a/very/long/link/that/does/not/break/anywhere/at/all/portfolio";

const job = (i) => ({
  id: i + 1, slug: `test-job-${i + 1}`, title: i % 2 ? "Waiter" : LONG, employer_name: i % 2 ? "Bagaicha" : COMPANY,
  location_name: "Ward 10, New Baneshwor, Kathmandu Metropolitan City, Bagmati", industry: "Hospitality and Tourism", work_type: "full_time", work_style: "onsite",
  min_salary: 25000, max_salary: 45000, skills_required: SKILLS, active_job_date: day(-i), created_at: day(-i), expiry_date: day(20 - i * 8),
  description: `<p>${BIO}</p><ul><li>Greet guests</li><li>Take orders</li></ul>`, requirements: "<p>Good communication.</p>", description_plain: BIO, requirements_plain: "Good communication.",
  experience_required: "2 years", number_of_vacancies: 12, is_bookmarked: i % 2 === 0, is_applied: i % 3 === 0, video_required: i === 0,
  approval_status: ["approved", "pending", "rejected"][i % 3], rejection_reason: "Please add the salary range and a clear location.", is_active: true, application_count: 128, unique_view_count: 12345,
});
const person = (i) => ({
  full_name: i % 2 ? "Sita Rai" : "Bishnu Prasad Chaudhary Tharu Shrestha", phone: "+977 9800000000", current_job_title: LONG, highest_education: "Bachelor's Degree", field_of_study: "Business Administration",
  area: "New Baneshwor", city: "Kathmandu Metropolitan City", bio: BIO, skills: SKILLS,
});
/** As ApplicantDetailSerializer sends it: ids for the job and applicant, and the profile beside them. */
const application = (i) => ({
  id: i + 1, slug: `application-${i + 1}`, job: 1, applicant: 100 + i, applicant_email: MAIL, status: ["applied", "shortlisted", "hired", "rejected"][i % 4], applied_at: day(-i), cover_letter: BIO, match_score: 87 - i, profile_video_resume: 1,
  profile_video_resume_detail: i % 2 ? null : { id: 1, title: "Hello", video_url: "/media/videos/test.mp4", duration_seconds: 50 },
  applicant_profile: {
    full_name: person(i).full_name, phone: "+977 9800000000", user_email: MAIL, skills: SKILLS, bio: BIO, area: "New Baneshwor", municipality_detail: { name: "Kathmandu Metropolitan City" }, district_detail: { name: "Kathmandu" },
    educations: [{ degree: "Bachelor's Degree", field_of_study: "Business Administration", institution: "Tribhuvan University", start_year: 2015, graduation_year: 2019 }],
    work_experiences: [{ job_title: LONG, company_name: COMPANY, start_date: "2019-01-01", is_current: true }], languages: [{ language: "Nepali" }, { language: "English" }], job_preference: { current_job_title: [LONG] },
  },
});
const applicant = (i) => ({
  id: i + 1, application_id: i + 1, application: i + 1, applicant: person(i), applicant_email: MAIL, status: ["applied", "reviewed", "shortlisted", "hired", "rejected"][i % 5],
  job: { title: LONG, slug: "test-job-1", employer_name: COMPANY, location_name: "Kathmandu" }, applied_at: day(-i), created_at: day(-i), cover_letter: BIO, match_score: 87 - i,
});
const seeker = {
  full_name: "Bishnu Prasad Chaudhary Tharu Shrestha", user_email: MAIL, phone: "+977 9800000000", dob: "1998-04-12", gender: "male", bio: BIO, skills: SKILLS, area: "New Baneshwor",
  province: 3, district: 27, municipality: 1, province_detail: { name: "Bagmati" }, district_detail: { name: "Kathmandu" }, municipality_detail: { name: "Kathmandu Metropolitan City" },
  job_preference: { current_job_title: [LONG, "Waiter"], preferred_work_env: ["full_time", "part_time"] },
};
const company = {
  full_name: COMPANY, user_email: MAIL, industry_type: "Hospitality and Tourism", organization_type: "Private", company_size: "51-200", founded_year: 2009,
  website: "https://www.himalayan-international-hospitality-and-trading.com.np/about-us/company", description: BIO, vision: BIO, pan_number: "123456789", company_registration_number: "987654321",
  phone: "+977 9800000000", address: "New Baneshwor, Kathmandu",
};
const plan = (i) => ({
  id: i + 1, package_name: i ? "Standard" : "Premium Recruitment and Video Resume Package", is_active: i < 2, is_approved: i !== 1, is_expired: i === 2, allowed_jobs: 10, used_jobs: 4, available_slots: 6, duration_days: 30,
  expiry_date: day(i === 2 ? -3 : 30), created_at: day(-9),
});
const room = (i) => ({
  id: i + 1, employer: { name: i % 2 ? "Bagaicha" : COMPANY }, job_seeker: { name: person(i).full_name }, job_title: LONG, last_message_preview: BIO, last_message_at: day(-i),
  unread_count_employer: i, unread_count_jobseeker: i, unread_count: i, can_chat: i !== 2, is_active: true,
});
const message = (i) => ({ id: i + 1, message: i % 4 ? "Namaste, are you free for an interview tomorrow at 11 am?" : BIO, is_mine: i % 2 === 0, created_at: day(-1 + i / 100), message_type: "text" });

/** Private reads, first match wins. `null` means "not found". */
const ROUTES = [
  [/^\/api\/profile\/jobseeker\/$/, () => seeker],
  [/^\/api\/profile\/company\/$/, () => company],
  [/^\/api\/profile\/hr\/$/, () => ({ full_name: "Ram Bahadur", position: "Human Resources Manager", phone: "+977 9800000000", address: "Kathmandu", bio: BIO })],
  [/^\/api\/profile\/work-experience\/$/, () => list(rep(3, (i) => ({ id: i + 1, job_title: LONG, company_name: COMPANY, location: "Kathmandu", employment_type: "full_time", start_date: "2019-01-01", end_date: "2023-01-01", is_current: i === 0 })))],
  [/^\/api\/profile\/education\/$/, () => list(rep(2, (i) => ({ id: i + 1, degree: "Bachelor's Degree", field_of_study: "Business Administration", institution: "Tribhuvan University, Faculty of Management", start_year: 2015, graduation_year: 2019, is_current: false })))],
  [/^\/api\/profile\/language\/$/, () => list([{ id: 1, language: "Nepali", proficiency: 5 }, { id: 2, language: "English", proficiency: 4 }])],
  [/^\/api\/profile\/video-resume\/$/, () => ({ max_slots: 3, video_resumes: rep(2, (i) => ({ id: i + 1, title: i ? "Short one" : LONG, video_url: "/media/videos/test.mp4", duration_seconds: 58, is_primary: i === 0 })) })],
  [/^\/api\/notifications\/unread-count\/$/, () => ({ count: 128 })],
  [/^\/api\/chat\/unread-count\/$/, () => ({ total_unread: 12 })],
  [/^\/api\/notifications\/preferences\/$/, () => ({ email_notifications: true, inapp_messages: true, email_application_status_updates: false, inapp_job_recommendations: true })],
  [/^\/api\/notifications\/$/, () => list(rep(6, (i) => ({ type: "application", title: i % 2 ? "New message" : `Your application for ${LONG} was reviewed`, message: BIO, is_read: i > 2, created_at: day(-i), job_slug: "test-job-1" })))],
  [/^\/api\/referral\/my-code\/$/, () => ({ code: "JOBMATCHY-REFERRAL-2026", referral_link: "https://jobmatchynepal.com/register?ref=JOBMATCHY-REFERRAL-2026-WITH-A-LONG-CODE", total_referrals: 7, recent_referrals: rep(4, (i) => ({ referred_user_name: person(i).full_name, created_at: day(-i) })) })],
  [/^\/api\/matching\/jobs\/$/, () => ({ matches: rep(6, (i) => ({ job: job(i), overall_score: 92 - i * 5, score_breakdown: { skills_match: 90, location_match: 70, experience_level: 60, salary_expectation: 80 } })) })],
  [/^\/api\/matching\/candidates\//, () => ({ matches: [] })],
  [/^\/api\/bookmarks\/$/, () => list(rep(5, (i) => ({ id: i + 1, job: job(i) })))],
  [/^\/api\/jobs\/$/, () => list(rep(14, job))],
  [/^\/api\/jobs\/[\w-]+\/$/, () => ({ ...job(0), is_applied: false, employer: { description: BIO, website: company.website, address: "Kathmandu" } })],
  [/^\/api\/applications\/$/, () => list(rep(10, applicant))],
  [/^\/api\/employer\/jobs\/$/, () => list(rep(8, job))],
  [/^\/api\/employer\/jobs\/[\w-]+\/applications\/$/, (url) => { const job = Number(url.pathname.match(/test-job-(\d+)/)?.[1] ?? 1); return rep(3, (i) => ({ ...application(i + job * 10), job })); }],
  [/^\/api\/employer\/jobs\/[\w-]+\/$/, () => job(0)],
  [/^\/api\/employer\/saved-applicants\/$/, () => (rep(4, (i) => ({ id: 50 + i, application_id: i + 1, applicant_name: person(i).full_name, applicant_email: MAIL, applicant_profile: application(i).applicant_profile, job_title: LONG, applied_at: day(-i), application_status: application(i).status })))],
  [/^\/api\/employer\/subscriptions\/available\/$/, () => ({ subscriptions: [plan(0)] })],
  [/^\/api\/subscriptions\/$/, () => list(rep(3, plan))],
  [/^\/api\/dashboard\/employer-counts\/$/, () => ({ total_jobs_posted: 128, total_unique_views: 123456, total_applications: 4821, successful_hires: 37 })],
  [/^\/api\/chat\/my-chats\/$/, () => list(rep(9, room))],
  [/^\/api\/chat\/rooms\/\d+\/messages\/$/, () => list(rep(24, message))],
];

let checks = 0;
const pay = (status) => ({ id: 1, amount: "2000.00", reference_label: "JMN0TEST0TEST01", qr_message: "TEST-ONLY-NOT-A-REAL-PAYMENT-".repeat(6), status, created_at: new Date().toISOString() });
const answer = (status, body) => Promise.resolve(new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));

globalThis.fetch = function fetch(input, init) {
  const url = new URL(typeof input === "string" ? input : (input.url ?? input));
  if (url.origin !== API) return real(input, init);
  const method = (init?.method ?? input.method ?? "GET").toUpperCase();
  if (method === "POST") {
    // Fonepay, pretended: the third status check finds the payment.
    if (url.pathname === "/api/subscriptions/") return answer(201, { id: 900 });
    if (url.pathname === "/api/payments/fonepay/initiate/") { checks = 0; return answer(201, pay("pending")); }
    if (url.pathname.startsWith("/api/payments/fonepay/status/")) return answer(200, pay(++checks >= 3 ? "success" : "pending"));
  }
  if (method !== "GET" && method !== "HEAD") return answer(503, { detail: "Writes are blocked in this test server." });
  if (url.pathname === "/api/auth/csrf/") return answer(200, {});
  const auth = new Headers(init?.headers ?? input.headers).get("authorization") ?? "";
  if (!auth) return real(input, init);
  // The real API keeps this list for job seekers.
  if (url.pathname === "/api/applications/" && auth.includes("mock-employer")) return answer(403, { detail: "Not allowed." });
  // A signed-in read never leaves this machine.
  const found = auth.includes("mock-") && ROUTES.find(([path]) => path.test(url.pathname));
  return found ? answer(200, found[1](url)) : answer(404, { detail: `No mock for ${url.pathname}` });
};
