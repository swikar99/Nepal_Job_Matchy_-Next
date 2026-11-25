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
    meta: { title: "किन JOB MATCHY", description: "स्वाइप मिलान, भिडियो परिचय, प्रमाणित प्रोफाइल र त्यही दिन भर्ना: JOB MATCHY नेपाल किन फरक छ।" },
    hero: { title: "कागज होइन, मान्छे हेरेर भर्ना", lead: "JOB MATCHY लाई जागिरको साधारण सूचीभन्दा फरक बनाउने दस कुरा।", find: "जागिर खोज्नुहोस्", hire: "कर्मचारी चाहियो" },
    facts: [{ value: "७७", label: "जिल्लामा सेवा" }, { value: "७", label: "प्रदेश" }, { value: "०", label: "CV आवश्यक" }],
    beta: "बिटा",
    numbers: ["१", "२", "३", "४", "५", "६", "७", "८", "९", "१०"],
    points: [
      { title: "भिडियोमा आफ्नो परिचय", description: "जागिर खोज्नेले भिडियोमा आफ्नो परिचय दिन्छन् र कम्पनीले आफ्नो कार्यस्थल देखाउँछ। अन्तर्वार्ता अघि नै दुवैले एकअर्कालाई राम्ररी चिन्छन्।" },
      { title: "च्याटबाटै छनोट", description: "मिलान भएपछि सजिलो च्याटमा सिधै कुरा गर्नुहोस्। CV मा नदेखिने व्यक्तित्व र कुरा गर्ने शैली बुझ्नुहोस्।", beta: true },
      { title: "प्रमाणित प्रोफाइल", description: "जागिर खोज्नेले परिचयपत्र र ठेगाना प्रमाणित गरेर ब्याज पाउन सक्छन्। कम्पनीको पनि जाँच हुन्छ।" },
      { title: "पूर्णकालीनदेखि एकदिने कामसम्म", description: "पूर्णकालीन, अंशकालिक, इन्टर्नशिप र आउटसोर्सिङसँगै “आजै कोही चाहियो” र “आजै काम गर्न चाहन्छु” पनि।" },
      { title: "तुरुन्तै भर्ना", description: "हतारको पद छिटो पूरा गर्नुहोस्। मिलान हुनेबित्तिकै च्याट गर्न मिल्ने भएकाले त्यही दिन भर्ना सम्भव छ।" },
      { title: "स्थानअनुसार खोज", description: "नजिकैको जागिर वा उम्मेदवार खोज्नुहोस्। सबै ७७ जिल्लामा सेवा उपलब्ध छ।" },
      { title: "सजिलो स्वाइप मिलान", description: "मन परे दायाँ, नपरे बायाँ स्वाइप गर्नुहोस्। सीपसँगै प्रोफाइल र फोटो पनि हेर्नुहोस्।" },
      { title: "साना व्यवसायदेखि ठूला कम्पनीसम्म", description: "स्थानीय भर्ना होस् वा धेरै जनाको, जागिर पोस्ट गर्न, ट्र्याक गर्न र छान्न एउटै ड्यासबोर्ड।", beta: true },
      { title: "AI ले गर्ने मिलान", description: "सीप, प्राथमिकता, स्थान र व्यक्तित्व हेरेर मिल्दो विकल्प सुझाउँछ।" },
      { title: "जापानको अनुभव", description: "JOB MATCHY Japan को भर्ना अनुभव, नेपालको जागिर बजारअनुसार ढालिएको।" },
    ],
    cta: { title: "आफैं हेर्नुहोस्", lead: "खुला जागिर स्वाइप गर्नुहोस्, वा जागिर पोस्ट गरेर उम्मेदवार भेट्नुहोस्।", find: "जागिर खोज्नुहोस्", post: "जागिर पोस्ट गर्नुहोस्" },
    art: {
      video: "मेरो परिचय",
      chat: ["आइतबारदेखि आउन सक्नुहुन्छ?", "सक्छु। कति बजे?", "बिहान ९ बजे। भेटौंला!"],
      verified: ["परिचयपत्र", "ठेगाना", "कम्पनी"],
      done: "जाँचियो",
      days: ["आ", "सो", "मं", "बु", "बि", "शु", "श"],
      hours: ["पूर्णकालीन", "अंशकालिक", "आज मात्र"],
      now: ["मिलान", "च्याट", "काम सुरु"],
      places: ["काठमाडौं", "पोखरा", "विराटनगर"],
      board: ["नयाँ", "छानिएका", "भर्ना"],
      match: ["सीप", "स्थान", "प्राथमिकता", "व्यक्तित्व"],
      countries: ["जापान", "नेपाल"],
    },
  },
};
