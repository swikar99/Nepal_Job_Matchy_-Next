export const STEPS = [
  { title: "Make a profile", description: "Add photos, skills and when you can work. No CV needed." },
  { title: "Swipe and match", description: "Right if you like the job, left to skip. Employers do the same." },
  { title: "Chat and start", description: "Talk to the employer in the app and agree on the details." },
];

export const FAQ_GROUPS = [
  {
    id: "general",
    label: "General",
    items: [
      ["What is JOB MATCHY Nepal?", "A job platform that connects employers and job seekers through smart matching. We serve all 77 districts across Nepal's 7 provinces, for every kind of work."],
      ["How does swipe to match work?", "Job seekers swipe right on jobs they like, and employers swipe right on candidates they want to meet. When both swipe right, it's a match and you can chat directly."],
      ["Is there a mobile app?", "Yes. It's on Google Play and the Apple App Store, with job browsing, swiping, messaging and profile management."],
      ["How is my data protected?", "We use SSL encryption and verify employer profiles. Our privacy policy explains what we collect and why."],
      ["Which areas do you cover?", "All 7 provinces, including Kathmandu, Pokhara, Chitwan, Butwal and Dharan. Search by location to find work nearby or in another district."],
    ],
  },
  {
    id: "jobseekers",
    label: "Job seekers",
    items: [
      ["Do I need a CV?", "No. Create a profile with your skills, experience and availability instead."],
      ["How do I find jobs near me?", "Search by place on the jobs page, or set your preferred work location in your profile."],
      ["What kinds of jobs are there?", "Roles across sectors such as hospitality, teaching, IT, sales and real estate, both full-time and part-time."],
      ["How can I improve my chances?", "Complete your profile with photos, add a video, verify your ID, reply quickly, and be honest about your availability and salary expectations."],
      ["Can I apply to several jobs?", "Yes, apply to as many as you like."],
    ],
  },
  {
    id: "employers",
    label: "Employers",
    items: [
      ["How much does it cost to post a job?", "You can start with a free post. Paid plans add tools and a longer run; see the pricing page for current prices."],
      ["How do I pay?", "We accept Fonepay."],
      ["How do I find qualified candidates?", "Filter by location, experience, education, salary expectations, language and availability."],
      ["Do you verify companies and jobs?", "Yes. Employers verify with business registration documents, and we review job posts to prevent scams."],
      ["Can I hire for remote work?", "Yes. Post on-site, hybrid or remote jobs, anywhere in Nepal."],
    ],
  },
] as const;

export const PRICING_FAQ = [
  ["Which plan should I start with?", "Try the Free plan for your first post. Choose Standard or Premium when you want more hiring tools."],
  ["What payment methods do you accept?", "We accept Fonepay."],
  ["Are fees refundable?", "Fees for job posts and paid services are non-refundable unless the cause is on our side. The employer terms have the details."],
] as const;

export const TIMELINE = [
  { year: "2022", title: "The idea begins", description: "The JOB MATCHY concept is created to connect people with better job opportunities." },
  { year: "2023", title: "Platform development", description: "Full-scale development of the platform and mobile app begins." },
  { year: "2024", title: "JOB MATCHY Japan launches", description: "The first service connects foreign job seekers with employers in Japan." },
  { year: "2024", title: "JOB MATCHY Nepal begins", description: "A Nepal-focused concept is developed to create more jobs within the country." },
  { year: "2025", title: "Building for Nepal", description: "The platform is adapted for Nepal's domestic job market." },
  { year: "April 2026", title: "JOB MATCHY Nepal launches", description: "We start connecting job seekers and employers across Nepal." },
];

export const VALUES = [
  { title: "Empowering youth", description: "We connect Nepal's young talent with meaningful work, locally and globally." },
  { title: "Inclusivity and equality", description: "Equal opportunities for all, regardless of ethnicity, background or gender." },
  { title: "Community development", description: "We connect businesses with local talent across urban and rural Nepal." },
  { title: "Innovation and progress", description: "AI matching and location search make hiring faster and simpler." },
];

export const TEAM = [
  { name: "Nanami Wakayama", role: "CEO", image: "/images/nanami-wakayama.webp" },
  { name: "Suman Rayamajhi", role: "Marketing Manager", image: "/images/suman-rayamajhi.webp" },
  { name: "Najmul Hak Ansari", role: "Senior Full Stack Developer", image: "/images/najmul-hak-ansari.webp" },
  { name: "Manish Nepal", role: "Sales Executive", image: "/images/manish-nepal.webp" },
  { name: "Roma Lama", role: "Sales Executive", image: "/images/roma-lama.webp" },
  { name: "Abhishek Kafle", role: "Sales Executive", image: "/images/abhishek-kafle.webp" },
];
