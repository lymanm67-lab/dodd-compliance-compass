export const WEBINAR_SERIES = {
  title: "DODD Provider Pause Readiness Webinar",
  subtitle: "A 90-Minute Live Webinar to Help You Prepare, Protect, and Position Your Provider Business",
  duration: "90 minutes",
  bookCallUrl: "/webinars/dodd-pause-readiness/book-call",
  date: "June 23, 2026",
  time: "11:00 AM EST",
  startsAtIso: "2026-06-23T15:00:00Z", // 11 AM EST = 15:00 UTC
  seatCap: 250,
  seatsClaimedBase: 187,
  zoomUrl: "https://us06web.zoom.us/j/83488017356?pwd=EebjGwExdCvdA35ARX4QKR0C2NDhpS.1",
  zoomMeetingId: "834 8801 7356",
  presenter: {
    name: "Dr. Lyman Montgomery",
    title: "Founder, FocusOS · DODD Compliance Strategist",
    headline: "20+ years guiding Ohio DODD providers from application to audit-ready.",
    linkedInUrl: "https://www.linkedin.com/in/lymanmontgomery",
    credentials: [
      "PhD — Human Resource Management",
      "Former DODD Agency Co-owner, 20+ years",
      "500+ DODD providers coached",
      "Author, Compliance Operating System",
    ],
    bio: "Dr. Lyman Montgomery is the founder of FocusOS and a long-time compliance advisor for Ohio DODD providers. He has guided hundreds of independent providers and small agencies through certification, audits, and growth, and now leads the Provider Pause Readiness Webinar to help providers use this window strategically.",
  },
};

export const FREE_TRIAL_OFFER = {
  days: 15,
  product: "FocusOS Compliance App",
  perks: [
    "Full access to the Provider Readiness Checklist and Score",
    "Compliance File Vault with secure document storage",
    "AI-powered Audit Specialist and Mock Audit tools",
    "Billing, EVV, and DODD regulatory monitoring",
  ],
};

export const TRUST_STATS = [
  { value: "500+", label: "Ohio DODD providers served" },
  { value: "20+ yrs", label: "Compliance leadership" },
  { value: "HIPAA", label: "Aware tools & workflows" },
  { value: "4.9★", label: "Average attendee rating" },
];

export const OUTCOMES = [
  "Know exactly where you stand on DODD readiness — current or future provider.",
  "Walk away with a prioritized 90-day action plan for the pause window.",
  "Get the documentation, training, and billing systems to protect your certification.",
  "Leave with a personalized next-step checklist and direct access to the FocusOS team for follow-up questions.",
];

export const WHO_FOR = {
  forYou: [
    "Future Independent Providers planning to apply when the window reopens",
    "Currently certified Independent Providers protecting their status",
    "Small agency owners tightening compliance and documentation",
    "DSPs and support professionals moving toward provider status",
  ],
  notForYou: [
    "Providers outside Ohio with no plan to serve DODD waivers",
    "Anyone looking for a get-certified-overnight shortcut",
    "Operators unwilling to maintain documentation or training",
  ],
};

export const TESTIMONIALS = [
  {
    quote: "Dr. Montgomery's checklist saved my certification. I walked into my review with every document ready.",
    name: "Tanya R.",
    role: "Independent Provider · Cuyahoga County",
  },
  {
    quote: "The pause felt like a disaster until this session reframed it. I have a real plan now.",
    name: "Marcus B.",
    role: "Future Provider · Franklin County",
  },
  {
    quote: "FocusOS replaced three spreadsheets and a binder. My audit prep takes a fraction of the time.",
    name: "Andrea L.",
    role: "Small Agency Owner · Hamilton County",
  },
];

export const FAQS = [
  { q: "Is the webinar really free?", a: "Yes. The 90-minute live session is completely free. Every attendee also gets a 15-day free trial of the FocusOS Compliance App." },
  { q: "Will there be a replay?", a: "Yes. All registrants receive the replay link within 24 hours of the live session." },
  { q: "Do I need a Zoom account?", a: "No account required. After you register, the Zoom room opens automatically and the link is also emailed to you." },
  { q: "Is this only for Ohio providers?", a: "Yes. The content is focused on Ohio DODD certification, compliance, and the current provider pause." },
  { q: "What is the 3-Day Masterclass?", a: "An optional deep-dive offered exclusively to webinar attendees. Enrollment details and pricing are shared live during the webinar." },
  { q: "How does the 15-day free trial work?", a: "Every registrant gets a 15-day free trial of the FocusOS Compliance App — no credit card required to start. Cancel anytime before day 15 and you will not be charged." },
];

export const MASTERCLASS_BONUSES: {
  title: string;
  value: string;
  href?: string;
  cta?: string;
  download?: boolean;
  external?: boolean;
}[] = [
  {
    title: "Provider Readiness PDF Workbook",
    value: "$97 value",
    href: "/pause-readiness-workbook.pdf",
    cta: "Download workbook",
    download: true,
    external: true,
  },
  { title: "Document Templates Pack (policies, ISP, progress notes)", value: "$147 value" },
  { title: "1:1 Compliance File Review with the FocusOS team", value: "$297 value" },
  { title: "Private attendee community for 90 days", value: "$197 value" },
];



export const MASTERCLASS_OFFER = {
  title: "Provider Pause Readiness 3-Day Masterclass",
  tagline: "The deep-dive offered to every webinar attendee.",
  length: "3 days · 90 minutes per day",
  promise:
    "Go beyond the webinar with a hands-on 3-day implementation experience. Build your readiness checklist, organize your compliance files, and walk away with a ready-to-execute action plan.",
  days: [
    { n: 1, title: "Prepare", body: "Map your provider status, gather required documents, and build your personalized readiness checklist." },
    { n: 2, title: "Protect", body: "Audit your compliance files, training, and service documentation so nothing puts your certification at risk." },
    { n: 3, title: "Position", body: "Strengthen referral readiness, county board relationships, and your 90-day action plan for when the pause lifts." },
  ],
  cta: "Reserve your Masterclass seat",
};

export const PROVIDER_TYPES = [
  "Future Independent Provider",
  "Current Independent Provider",
  "Small Agency Provider",
  "Agency Owner",
  "DSP",
  "Consultant or Support Professional",
  "Other",
] as const;

export const CURRENT_STATUS_OPTIONS = [
  "Not certified yet",
  "Application was planned",
  "Application was submitted before the pause",
  "Currently certified",
  "Agency provider",
  "Not sure",
] as const;

export const BIGGEST_CONCERNS = [
  "Understanding the pause",
  "Getting certified",
  "Compliance documentation",
  "Training requirements",
  "Billing and EVV",
  "Audit readiness",
  "Business setup",
  "Finding clients or referrals",
  "Other",
] as const;

// Lead capture: motivation for attending (drives admin Webinar Insights metrics)
export const ATTENDANCE_REASONS = [
  "I am concerned independent providers may be eliminated",
  "I am a family caregiver and may be affected",
  "I want to understand the DODD provider pause",
  "I am currently certified and want to protect my provider status",
  "I planned to apply and need to know what to do next",
  "I need help with documentation and compliance",
  "I want to understand proposed Ohio legislation",
  "I want to prepare before rules change",
  "Other",
] as const;

export const LEGISLATION_ALERT = {
  sectionTitle: "Are Independent Provider Services at Risk?",
  subtitle: "There is a lot of confusion right now. Providers need facts, not rumors.",
  body: "Many current and future DODD providers have heard rumors that independent provider services may be eliminated. While there is no confirmed elimination of all independent provider services, there is proposed legislation in Ohio that could significantly affect family-provided personal care services, EVV requirements, oversight, payment rules, and provider compliance expectations.",
  importance: "This is one of the most important reasons to attend the DODD Provider Pause Readiness Webinar Series.",
  promise: "The webinar will help providers understand what is confirmed, what is proposed, what is still unknown, and what they should do now to prepare.",
  alertTitle: "Important Provider Alert",
  alertBody: "Proposed Ohio legislation may impact Medicaid payment for some family-provided personal care services under HCBS waivers. It may also increase oversight, EVV verification, prior authorization, payment integrity reviews, and compliance requirements for in-home care providers.",
  cta: "Register to Understand What This Means",
};

export const LEGISLATION_WHY_NOW = [
  { title: "Do Not Build Your Business on Rumors", body: "Providers need clear information about what is confirmed, what is proposed, and what may change. The webinar will separate facts from fear." },
  { title: "Family Caregivers May Be Impacted", body: "Some proposed language could affect payment for family members providing personal care services to waiver participants. Providers and families need to understand the possible impact." },
  { title: "Compliance Pressure Is Increasing", body: "Even if independent provider services are not eliminated, oversight, EVV tracking, documentation expectations, and payment reviews may become stricter." },
  { title: "Preparation Creates Protection", body: "Current providers should review their documentation, training records, billing practices, service notes, and compliance files before changes take effect." },
];

export const WEBINAR_COVERAGE = [
  "What the DODD provider pause means",
  "Whether independent providers are being eliminated",
  "What proposed Ohio legislation may change",
  "How family caregivers could be affected",
  "What current providers should do now",
  "What future providers should prepare during the pause",
  "How to strengthen documentation and compliance files",
  "How to reduce business risk during uncertain times",
  "How to prepare for increased EVV and oversight requirements",
  "When to seek professional compliance support",
];

export const BONUS_SESSION = {
  title: "Are DODD Independent Providers Being Eliminated?",
  description: "This bonus session will address the rumors, proposed legislation, provider pause, and compliance changes affecting current and future DODD providers. Participants will learn how to separate confirmed facts from speculation and how to prepare their provider business for what may come next.",
};

export const URGENCY_BLOCK = {
  headline: "This Is the Time to Get Clear",
  body: "The rules may be changing. The provider landscape may be tightening. The worst move is to wait, guess, or rely on social media rumors. This webinar series gives providers a clear place to understand the pause, the proposed legislation, and the compliance steps they should take now.",
};

export const LEGISLATION_FAQS = [
  { q: "Are DODD independent providers being eliminated?", a: "There is no confirmed elimination of all independent provider services. However, proposed legislation may impact family-provided personal care services, EVV requirements, oversight, payment rules, and compliance expectations. The webinar will explain the difference between confirmed changes, proposed changes, and provider rumors." },
  { q: "Should current independent providers be worried?", a: "Current providers should not panic, but they should prepare. This is the time to review documentation, training, billing practices, EVV habits, service notes, and compliance files." },
  { q: "Should future providers still prepare during the pause?", a: "Yes. The pause may delay applications, but it does not stop preparation. Future providers can use this time to gather documents, complete training, understand compliance requirements, and build a stronger readiness file." },
  { q: "Will this webinar provide legal advice?", a: "No. This webinar is for educational and informational purposes only. It is designed to help providers understand the current provider environment, prepare their files, and identify next steps." },
];

export const HOMEPAGE_WEBINAR_BANNER = {
  headline: "DODD Providers, Do Not Rely on Rumors",
  body: "The provider pause and proposed Ohio legislation have created serious questions for independent providers, family caregivers, and small agencies. Join the FocusOS DODD Provider Pause Readiness Webinar Series to understand what is changing, what is proposed, and what you should do now.",
  cta: "Register for the Webinar",
  href: "/webinars/dodd-pause-readiness#register",
};

export const PAIN_POINTS = [
  "I was planning to apply, but now I do not know what to do.",
  "I am already certified, but I want to protect my provider status.",
  "I need help organizing my documentation and training records.",
  "I do not fully understand billing, EVV, or compliance expectations.",
  "I want to be ready when the application window opens again.",
  "I do not want to make a mistake that creates compliance risk.",
];

export const OPPORTUNITY_PILLARS = [
  { title: "Prepare", body: "Gather documents, training records, policies, and readiness materials before the pause is lifted." },
  { title: "Protect", body: "Review service documentation, compliance files, billing habits, and provider responsibilities." },
  { title: "Position", body: "Strengthen your business foundation so you are ready for referrals, reviews, and future growth." },
];

export const WEBINAR_MODULES = [
  { n: 1, title: "Understanding the DODD Provider Pause", description: "Learn what the pause means, who may be affected, what current providers can still do, and what future providers should prepare during the waiting period." },
  { n: 2, title: "Independent Provider Readiness Checklist", description: "Walk through the key documents, training records, business setup items, and compliance habits future providers should begin organizing now." },
  { n: 3, title: "Protecting Your Certification as a Current Provider", description: "Review the core compliance areas current providers should monitor, including documentation, training, incident reporting, billing support, and service delivery records." },
  { n: 4, title: "Compliance Files, Documentation, and Audit Readiness", description: "Learn how to organize provider files, track missing items, prepare for reviews, and avoid common documentation mistakes." },
  { n: 5, title: "Turning the Pause Into a Business Advantage", description: "Learn how providers can improve operations, strengthen referral readiness, build county relationships, and prepare for sustainable growth." },
];

export type ChecklistCategory = {
  key: string;
  label: string;
  scoreCategory: "documentation" | "training" | "compliance" | "billing" | "business" | "growth";
  items: { key: string; label: string }[];
};

export const CHECKLIST_CATEGORIES: ChecklistCategory[] = [
  {
    key: "personal_business",
    label: "Personal and business information",
    scoreCategory: "business",
    items: [
      { key: "pb_legal_name", label: "Legal name and SSN/EIN on file" },
      { key: "pb_address", label: "Current address and contact info documented" },
      { key: "pb_resume", label: "Provider resume / bio current" },
    ],
  },
  {
    key: "required_training",
    label: "Required training",
    scoreCategory: "training",
    items: [
      { key: "tr_initial_dodd", label: "Initial DODD provider training complete" },
      { key: "tr_cpr_first_aid", label: "CPR and First Aid current" },
      { key: "tr_mui", label: "MUI / UI training current" },
      { key: "tr_hipaa", label: "HIPAA training complete" },
      { key: "tr_annual_8hr", label: "Annual 8-hour training tracked" },
    ],
  },
  {
    key: "compliance_docs",
    label: "Compliance documents",
    scoreCategory: "compliance",
    items: [
      { key: "cd_bci_fbi", label: "BCI and FBI background checks on file" },
      { key: "cd_abuser_registry", label: "Abuser Registry check current" },
      { key: "cd_driver_license", label: "Driver license / auto insurance on file" },
      { key: "cd_tb_test", label: "TB test on file" },
    ],
  },
  {
    key: "service_doc",
    label: "Service documentation readiness",
    scoreCategory: "documentation",
    items: [
      { key: "sd_isp_review", label: "ISP review process documented" },
      { key: "sd_progress_notes", label: "Progress note template ready" },
      { key: "sd_outcome_tracking", label: "Outcome tracking method in place" },
    ],
  },
  {
    key: "billing_evv",
    label: "Billing and EVV readiness",
    scoreCategory: "billing",
    items: [
      { key: "be_evv_account", label: "EVV (Sandata) account active" },
      { key: "be_billing_codes", label: "HCPCS / billing codes understood" },
      { key: "be_claims_workflow", label: "Claims submission workflow defined" },
    ],
  },
  {
    key: "policies",
    label: "Policies and procedures",
    scoreCategory: "compliance",
    items: [
      { key: "pp_incident_reporting", label: "Incident reporting policy written" },
      { key: "pp_hipaa_policy", label: "HIPAA / privacy policy written" },
      { key: "pp_emergency_plan", label: "Emergency / backup staffing plan" },
    ],
  },
  {
    key: "county_board",
    label: "County board relationship preparation",
    scoreCategory: "growth",
    items: [
      { key: "cb_intro_sent", label: "Introduction sent to local SSAs" },
      { key: "cb_referral_packet", label: "One-page referral packet ready" },
    ],
  },
  {
    key: "business_foundation",
    label: "Business foundation",
    scoreCategory: "business",
    items: [
      { key: "bf_llc_formed", label: "LLC formed and EIN issued" },
      { key: "bf_business_bank", label: "Business bank account open" },
      { key: "bf_liability_insurance", label: "Professional liability insurance active" },
      { key: "bf_accounting", label: "Accounting / bookkeeping system set up" },
    ],
  },
  {
    key: "next_steps",
    label: "Next-step action plan",
    scoreCategory: "growth",
    items: [
      { key: "ns_priorities_set", label: "Top 3 priorities documented" },
      { key: "ns_call_scheduled", label: "Provider Pause Readiness Call scheduled" },
    ],
  },
];

export const VAULT_CATEGORIES = [
  "Training certificates",
  "CPR and First Aid",
  "Background check documents",
  "Provider certification documents",
  "Policies and procedures",
  "Service documentation samples",
  "Incident reporting materials",
  "Billing support documents",
  "Business formation documents",
  "Insurance documents",
] as const;

export const SCORE_LEVELS = [
  { min: 90, label: "Strong Readiness Position", color: "text-emerald-600", bg: "bg-emerald-50" },
  { min: 70, label: "Nearly Ready", color: "text-sky-600", bg: "bg-sky-50" },
  { min: 40, label: "Needs Work", color: "text-amber-600", bg: "bg-amber-50" },
  { min: 0, label: "Not Ready Yet", color: "text-rose-600", bg: "bg-rose-50" },
];

export function getReadinessLevel(pct: number) {
  return SCORE_LEVELS.find((l) => pct >= l.min) ?? SCORE_LEVELS[SCORE_LEVELS.length - 1];
}

export const LEAD_STAGES = [
  { value: "registered", label: "Registered" },
  { value: "attended", label: "Attended Webinar" },
  { value: "checklist_done", label: "Completed Checklist" },
  { value: "call_requested", label: "Requested Readiness Call" },
  { value: "consult_booked", label: "Consultation Booked" },
  { value: "proposal_sent", label: "Proposal Sent" },
  { value: "converted", label: "Client Converted" },
  { value: "not_ready", label: "Not Ready Yet" },
] as const;

export const DISCLAIMER_TEXT =
  "This webinar and the optional 3-Day Masterclass are for educational and informational purposes only. They do not guarantee provider approval, certification, enrollment, payment, or compliance outcomes. Providers are responsible for reviewing current guidance from Ohio Medicaid, DODD, and applicable county boards, and for following all laws, rules, and requirements.";
