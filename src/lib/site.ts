export const SITE = {
  name: "JOB MATCHY Nepal",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "https://jobmatchynepal.com",
  company: "Career Bridge Nepal Pvt. Ltd.",
  email: "info@jobmatchynepal.com",
  phones: [
    { label: "9700037348", href: "tel:+9779700037348" },
    { label: "01-4500399", href: "tel:+97714500399" },
  ],
  hours: "Sun – Fri, 9:00 AM – 6:00 PM",
  address: "Kathmandu, Nepal",
  whatsapp:
    "https://wa.me/9779700037348?text=Hello%2C%20I%20need%20help%20with%20Job%20Matchy%20Nepal",
  playStore:
    "https://play.google.com/store/apps/details?id=com.jobmatchynepalapp.jobmatchynepal",
  appStore: "https://apps.apple.com/np/app/jobmatchy-nepal/id6756206091",
} as const;

export const MAIN_NAV = [
  { label: "Find jobs", href: "/jobs" },
  { label: "Why JOB MATCHY", href: "/unique-points" },
  { label: "Services", href: "/services" },
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
] as const;

export const FOOTER_NAV = [
  {
    title: "Explore",
    links: [
      { label: "Browse jobs", href: "/jobs" },
      { label: "Services", href: "/services" },
      { label: "Pricing", href: "/pricing" },
      { label: "Why JOB MATCHY", href: "/unique-points" },
      { label: "FAQs", href: "/faq" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Employer terms", href: "/terms" },
      { label: "Privacy policy", href: "/privacy" },
    ],
  },
] as const;

export const SOCIALS = [
  { label: "Facebook", href: "https://www.facebook.com/profile.php?id=61586868780615" },
  { label: "Instagram", href: "https://www.instagram.com/jobmatchynepal" },
  { label: "TikTok", href: "https://www.tiktok.com/@jobmatchynepal" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/job-matchy-nepal-388801410/" },
] as const;
