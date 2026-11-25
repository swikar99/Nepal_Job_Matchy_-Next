import type { Action } from "@/components/marketing/sections";

type Item = { title: string; description: string };
export type Service = {
  slug: string;
  name: string;
  summary: string;
  title: string;
  lead: string;
  image: string;
  actions: Action[];
  groups: { title: string; lead?: string; items: Item[] }[];
  steps?: { title: string; items: Item[] };
  benefits: { title: string; items: string[] };
  industries?: string[];
  cta: { title: string; lead: string; actions: Action[] };
};

const item = (title: string, description: string): Item => ({ title, description });

export const SERVICES: Service[] = [
  {
    slug: "vacancy-announcement",
    name: "Vacancy announcements",
    summary: "Publish vacancies with salary, photos and requirements, then track and shortlist applicants from one dashboard.",
    title: "Post jobs and manage vacancies in one place",
    lead: "Publish vacancies with salary, photos and requirements, then track and shortlist applicants from one dashboard.",
    image: "/images/service-vacancy.webp",
    actions: [{ label: "Start posting jobs", href: "/login" }, { label: "View pricing", href: "/pricing" }],
    groups: [{
      title: "Everything you need to hire",
      items: [
        item("Quick job posting", "Create a clear job listing in minutes with a simple form."),
        item("Applicant tracking", "Track and manage every application from one dashboard."),
        item("Analytics", "See job views, applications and candidate engagement."),
        item("Targeted reach", "Reach candidates across all 77 districts of Nepal."),
        item("Real-time updates", "Get a notification when someone applies."),
        item("Verified candidates", "Look for candidates with verified profiles."),
      ],
    }],
    benefits: {
      title: "Why manage vacancies here",
      items: ["Add photos, salary details and full job descriptions", "Filter and shortlist candidates with ease", "Download candidate resumes", "Schedule interviews from the platform", "Track each stage of your hiring"],
    },
    cta: { title: "Ready to start hiring?", lead: "Your first job post is free.", actions: [{ label: "Post a job", href: "/login" }] },
  },
  {
    slug: "recruitment-tools",
    name: "Recruitment tools",
    summary: "AI candidate matching, chat-based screening and swipe hiring to find the right people faster.",
    title: "Find the right people faster with AI matching",
    lead: "AI candidate matching, chat-based screening and swipe hiring, together in one workflow.",
    image: "/images/service-ai.webp",
    actions: [{ label: "Try AI matching", href: "/login" }, { label: "All services", href: "/services" }],
    groups: [{
      title: "Tools that do the sorting for you",
      items: [
        item("AI-powered matching", "Compares skills, experience and preferences to suggest candidates who fit."),
        item("Chat-based screening", "Get a feel for communication style through direct in-app conversations."),
        item("Swipe hiring", "Review candidates quickly: right if you're interested, left to skip."),
        item("Smart recommendations", "Suggestions that adapt to your hiring patterns."),
        item("Match scoring", "See a compatibility score for each candidate against the job."),
        item("Verified profiles", "Check for verified identities before you decide."),
      ],
    }],
    steps: {
      title: "From post to hire in four steps",
      items: [
        item("Post your job", "Add the requirements, skills and preferences."),
        item("Get matches", "The algorithm suggests qualified candidates."),
        item("Review and swipe", "Browse profiles, watch videos and show interest."),
        item("Chat and hire", "Talk directly, screen in chat and make your hire."),
      ],
    },
    benefits: { title: "Spend less time screening", items: ["See the strongest matches first", "Shortlist without reading every resume", "Keep screening and chat in one place"] },
    cta: { title: "Let the matches come to you", lead: "Post a job and see who fits.", actions: [{ label: "Start hiring", href: "/login" }] },
  },
  {
    slug: "video-resume",
    name: "Video resumes",
    summary: "Short video intros from job seekers and workplace videos from companies, so both sides can judge fit before interviews.",
    title: "See the person behind the resume",
    lead: "Short video intros from job seekers and workplace videos from companies, so both sides can judge fit before an interview.",
    image: "/images/service-video.webp",
    actions: [{ label: "Create a video profile", href: "/jobseeker-login" }, { label: "I'm hiring", href: "/login" }],
    groups: [
      {
        title: "For job seekers",
        lead: "Let employers meet the real you.",
        items: [
          item("Self-introduction videos", "Show your personality, communication skills and enthusiasm."),
          item("Go beyond the CV", "Say what a page of text can't."),
          item("Get noticed", "Give employers a reason to open your profile."),
        ],
      },
      {
        title: "For employers",
        lead: "Know more before you schedule.",
        items: [
          item("Watch before the interview", "See how candidates communicate before meeting them."),
          item("Decide with more context", "Judge candidates on more than paper."),
          item("Workplace videos", "Show your culture to attract people who fit it."),
        ],
      },
    ],
    benefits: {
      title: "Why video works",
      items: ["Assess soft skills before interviews", "See personality as well as qualifications", "Spend less time on poor fits", "Build your brand with company videos"],
    },
    cta: { title: "Put a face to your profile", lead: "Record a short introduction, or explore candidates who have.", actions: [{ label: "Create a video profile", href: "/jobseeker-login" }, { label: "Browse candidates", href: "/login" }] },
  },
  {
    slug: "communication",
    name: "In-app chat",
    summary: "Employers and candidates chat directly in the platform after matching. Real time, no email.",
    title: "Match, then start talking",
    lead: "Employers and candidates chat directly in the platform after matching, so nobody waits on email.",
    image: "/images/service-chat.webp",
    actions: [{ label: "Start chatting", href: "/jobseeker-login" }, { label: "All services", href: "/services" }],
    groups: [{
      title: "Simple, direct conversations",
      items: [
        item("Real-time chat", "Instant messages between employers and candidates."),
        item("Notifications", "Know as soon as you receive a message."),
        item("Message history", "Conversations are saved so you can look back."),
        item("Private by default", "Your conversations stay within JOB MATCHY."),
        item("Quick replies", "Answer common questions faster."),
        item("Contact exchange", "Share contact details when you're ready."),
      ],
    }],
    steps: {
      title: "From match to conversation",
      items: [
        item("Match first", "Match based on profile and requirements."),
        item("Start chatting", "Open a conversation inside the app."),
        item("Screen and plan", "Ask questions and agree on next steps."),
        item("Move forward", "Schedule interviews and exchange contacts."),
      ],
    },
    benefits: { title: "Why chat in the app", items: ["No waiting for email replies", "Every conversation in one place", "Works on web and mobile"] },
    cta: { title: "Your next match is one message away", lead: "Make a profile and start the conversation.", actions: [{ label: "Get started", href: "/jobseeker-login" }] },
  },
  {
    slug: "outsourcing",
    name: "Outsourcing",
    summary: "Flexible staffing for full-time, part-time, contract and one-day gigs. We source, screen and place workers.",
    title: "Staff for a day, a season or the long term",
    lead: "Flexible staffing for full-time, part-time, contract and one-day gigs. We source, screen and place workers.",
    image: "/images/service-outsourcing.webp",
    actions: [{ label: "Get a quote", href: "/contact" }, { label: "Post a job", href: "/login" }],
    groups: [{
      title: "Staffing for every need",
      items: [
        item("Full-time", "Permanent employees for long-term needs."),
        item("Part-time", "Workers for flexible schedules."),
        item("Contract", "Project-based hiring for a set period."),
        item("One-day gigs", "Staff for urgent, same-day needs."),
        item("Freelance", "Skilled people for specialised tasks."),
        item("Internships", "Motivated interns to support your team."),
      ],
    }],
    steps: {
      title: "How we work",
      items: [
        item("Sourcing", "We find qualified candidates across Nepal."),
        item("Screening", "We check skills, background and references."),
        item("Placement", "We handle placement and onboarding logistics."),
        item("Management", "Ongoing support for payroll and compliance."),
      ],
    },
    benefits: { title: "Why outsource with us", items: ["Pre-screened workers", "Any duration, from one day up", "Coverage across all 77 districts", "Help with payroll and compliance"] },
    cta: { title: "Need people soon?", lead: "Tell us what you need and we'll talk it through.", actions: [{ label: "Contact us", href: "/contact" }, { label: "Post a job", href: "/login" }] },
  },
  {
    slug: "hr-consulting",
    name: "HR consulting",
    summary: "HR advice from JOB MATCHY Japan: hiring strategy, workforce planning and process design for Nepal.",
    title: "HR advice built for Nepal",
    lead: "Hiring strategy, workforce planning and process design, backed by experience from JOB MATCHY Japan.",
    image: "/images/service-hr.webp",
    actions: [{ label: "Book a consultation", href: "/contact" }, { label: "All services", href: "/services" }],
    groups: [{
      title: "From strategy to daily practice",
      items: [
        item("Hiring strategy", "Recruitment plans that fit your business and market."),
        item("Workforce planning", "The right team size, skills and structure."),
        item("Process design", "Efficient HR processes for the Nepal market."),
        item("Policy development", "HR policies aligned with local labor law."),
        item("Performance management", "Systems that support engagement and productivity."),
        item("Compensation and benefits", "Packages that attract and keep good people."),
      ],
    }],
    steps: {
      title: "How we work with you",
      items: [
        item("Discovery", "We learn your business, challenges and goals."),
        item("Analysis", "We review current HR practice and find gaps."),
        item("Strategy", "We build a plan and roadmap for you."),
        item("Implementation", "We carry it out and keep improving it."),
      ],
    },
    benefits: { title: "What we bring", items: ["Understanding of Nepal's labor market", "Experience from JOB MATCHY Japan", "Knowledge of local labor law", "Plans that scale from SMEs to enterprises"] },
    industries: ["Technology & IT", "Manufacturing", "Hospitality & Tourism", "Banking & Finance", "Healthcare", "Retail & E-commerce", "Education", "Construction"],
    cta: { title: "Let's look at your HR together", lead: "Book a free consultation with our team.", actions: [{ label: "Book a consultation", href: "/contact" }] },
  },
];

export function getService(slug: string) {
  const service = SERVICES.find((s) => s.slug === slug);
  if (!service) throw new Error(`Unknown service: ${slug}`);
  return service;
}
