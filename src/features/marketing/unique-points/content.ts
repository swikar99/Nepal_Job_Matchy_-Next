import type { Lang } from "@/i18n/config";

type Point = { title: string; description: string; beta?: boolean };
export type Content = {
  meta: { title: string; description: string };
  hero: { title: string; lead: string; find: string; hire: string };
  facts: { value: string; label: string }[];
  points: Point[];
  beta: string;
  numbers: string[];
  cta: { title: string; lead: string; find: string; post: string };
  art: {
    video: string;
    chat: [string, string, string];
    verified: [string, string, string];
    done: string;
    days: string[];
    hours: [string, string, string];
    now: [string, string, string];
    places: [string, string, string];
    board: [string, string, string];
    match: [string, string, string, string];
    countries: [string, string];
  };
};

export const CONTENT: Record<Lang, Content> = {
  en: {
    meta: { title: "Why JOB MATCHY", description: "Swipe matching, video profiles, verified users and same-day hiring: what makes JOB MATCHY Nepal different." },
    hero: { title: "Hiring that looks at the whole person", lead: "Ten things that make JOB MATCHY different from a list of vacancies.", find: "Find a job", hire: "I'm hiring" },
    facts: [{ value: "77", label: "districts covered" }, { value: "7", label: "provinces" }, { value: "0", label: "CVs needed" }],
    beta: "Beta",
    numbers: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"],
    points: [
      { title: "Self-promotion videos", description: "Job seekers introduce themselves on video, and companies show their workplace. Both sides learn more before the interview." },
      { title: "Chat-based screening", description: "After matching, talk directly in an easy chat. Understand personality and communication style beyond the CV.", beta: true },
      { title: "Verified profiles", description: "Job seekers can verify their ID and residence to earn a badge. Companies go through screening too." },
      { title: "Full-time to one-day gigs", description: "Full-time, part-time, internships and outsourcing, plus “I need someone today” and “I want to work today”." },
      { title: "Immediate hiring", description: "Fill urgent vacancies quickly. Instant chat after matching makes same-day hiring possible." },
      { title: "Location-based search", description: "Find jobs or candidates nearby, with coverage across all 77 districts." },
      { title: "Easy swipe matching", description: "Swipe right to show interest, left to skip. Look at profiles and photos as well as skills." },
      { title: "From SMEs to large companies", description: "Local hiring or high-volume recruitment, with a dashboard for posting, tracking and filtering.", beta: true },
      { title: "AI-powered matching", description: "Looks at skills, preferences, location and personality to suggest compatible matches." },
      { title: "Expertise from Japan", description: "Recruitment know-how from JOB MATCHY Japan, adapted to Nepal's job market." },
    ],
    cta: { title: "See it for yourself", lead: "Swipe through open jobs, or post one and meet candidates.", find: "Find a job", post: "Post a job" },
    art: {
      video: "My introduction",
      chat: ["Can you start on Sunday?", "Yes, I can. What time?", "9 AM. See you then!"],
      verified: ["ID", "Residence", "Company"],
      done: "Checked",
      days: ["S", "M", "T", "W", "T", "F", "S"],
      hours: ["Full-time", "Part-time", "Today only"],
      now: ["Match", "Chat", "Start work"],
      places: ["Kathmandu", "Pokhara", "Biratnagar"],
      board: ["New", "Shortlisted", "Hired"],
      match: ["Skills", "Location", "Preferences", "Personality"],
      countries: ["Japan", "Nepal"],
    },
  },
  ne: {
    meta: { title: "किन JOB MATCHY", description: "भिडियोमा परिचय दिनुहोस्, विवरण जाँचिएका प्रोफाइल हेर्नुहोस् र मिल्ने उम्मेदवारसँग सिधै कुरा गर्नुहोस्। JOB MATCHY नेपालमा त्यही दिन कर्मचारी राख्न पनि सकिन्छ।" },
    hero: { title: "मान्छे चिनेर कर्मचारी राख्नुहोस्", lead: "JOB MATCHY मा जागिर खोज्न र कर्मचारी राख्न मिल्ने दस सुविधा।", find: "जागिर खोज्नुहोस्", hire: "कर्मचारी चाहियो" },
    facts: [{ value: "७७", label: "जिल्लामा सेवा" }, { value: "७", label: "प्रदेश" }, { value: "०", label: "CV आवश्यक" }],
    beta: "बिटा",
    numbers: ["१", "२", "३", "४", "५", "६", "७", "८", "९", "१०"],
    points: [
      { title: "भिडियोमा आफ्नो परिचय", description: "जागिर खोज्नेले भिडियोमा आफ्नो परिचय दिन्छन् र कम्पनीले आफ्नो कार्यस्थल देखाउँछ। अन्तर्वार्ताअघि नै दुवैले एकअर्कालाई राम्ररी चिन्छन्।" },
      { title: "च्याटबाटै छनोट", description: "दुवैलाई मन परेपछि सिधै सन्देश पठाउनुहोस्। उम्मेदवारले कसरी बोल्छन् र कस्तो काम गर्न चाहन्छन् भन्ने बुझ्न सक्नुहुन्छ।", beta: true },
      { title: "विवरण जाँचिएको प्रोफाइल", description: "जागिर खोज्नेको परिचयपत्र र ठेगाना जाँचिएपछि प्रोफाइलमा चिन्ह देखिन्छ। कम्पनीको विवरण पनि जाँचिन्छ।" },
      { title: "पूरा समयदेखि एक दिनको कामसम्म", description: "पूरा समयको, केही घण्टाको वा काम सिक्ने अवसर खोज्नुहोस्। अर्को कम्पनीबाट कर्मचारी ल्याउने वा एक दिनका लागि कर्मचारी खोज्ने सुविधा पनि छ।" },
      { title: "तुरुन्तै भर्ना", description: "तुरुन्त कर्मचारी चाहिएको छ भने, दुवैलाई मन परेपछि सिधै कुरा गर्नुहोस्। त्यही दिन कर्मचारी राख्न पनि सकिन्छ।" },
      { title: "ठाउँअनुसार खोज्नुहोस्", description: "नजिकैको जागिर वा उम्मेदवार खोज्नुहोस्। सबै ७७ जिल्लामा सेवा उपलब्ध छ।" },
      { title: "मन परेको कार्ड दायाँ सार्नुहोस्", description: "कार्ड मन परे दायाँ सार्नुहोस्। मन नपरे बायाँ सार्नुहोस्। कार्डमा सीप, विवरण र फोटो हेर्न सक्नुहुन्छ।" },
      { title: "साना व्यवसायदेखि ठूला कम्पनीसम्म", description: "एक जना चाहिएको होस् वा धेरै जना, जागिरको सूचना राख्न, आवेदन हेर्न र उम्मेदवार छान्न एउटै ठाउँ छ।", beta: true },
      { title: "AI ले दिने सुझाव", description: "AI ले सीप, रोजाइ, ठाउँ र व्यक्तिको स्वभाव हेरेर मिल्ने काम वा उम्मेदवार सुझाउँछ।" },
      { title: "जापानको अनुभव", description: "JOB MATCHY Japan को कर्मचारी खोज्ने अनुभवलाई नेपालको आवश्यकताअनुसार प्रयोग गरिएको छ।" },
    ],
    cta: { title: "आफैं हेर्नुहोस्", lead: "खुला जागिरका कार्ड हेर्नुहोस्। कर्मचारी चाहिएको छ भने जागिरको सूचना राख्नुहोस्।", find: "जागिर खोज्नुहोस्", post: "जागिरको सूचना राख्नुहोस्" },
    art: {
      video: "मेरो परिचय",
      chat: ["आइतबारदेखि आउन सक्नुहुन्छ?", "सक्छु। कति बजे?", "बिहान ९ बजे। भेटौंला!"],
      verified: ["परिचयपत्र", "ठेगाना", "कम्पनी"],
      done: "जाँचियो",
      days: ["आ", "सो", "मं", "बु", "बि", "शु", "श"],
      hours: ["पूरा समय", "केही घण्टा", "आज मात्र"],
      now: ["दुवैलाई मन पर्‍यो", "कुरा गर्नुहोस्", "काम सुरु"],
      places: ["काठमाडौं", "पोखरा", "विराटनगर"],
      board: ["नयाँ", "छानिएका", "भर्ना"],
      match: ["सीप", "स्थान", "प्राथमिकता", "व्यक्तित्व"],
      countries: ["जापान", "नेपाल"],
    },
  },
};
