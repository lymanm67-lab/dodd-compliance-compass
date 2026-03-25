import type { ProviderTypeId } from "@/constants/providerTypes";

export interface RoadmapWeek {
  week: number;
  title: string;
  days: string;
  tasks: { action: string; tip?: string }[];
}

export interface ProviderRoadmap {
  providerType: ProviderTypeId;
  headline: string;
  targetClient: string;
  weeks: RoadmapWeek[];
}

const shared = {
  buildProfile: { action: "Complete your FocusOS agency profile and compliance snapshot", tip: "A completed profile builds credibility with referral sources" },
  googleBusiness: { action: "Set up or update your Google Business Profile", tip: "Most families search online first — rank locally" },
  networkCounty: { action: "Connect with your County Board of DD / SSA office", tip: "Introduce yourself and ask about their referral process" },
  joinAssociation: { action: "Join your state provider association (OPRA, ODA, etc.)" },
  prepDocs: { action: "Prepare marketing materials: one-pager, business cards, and capability statement" },
  followUp: { action: "Follow up with every contact within 48 hours — email + phone" },
  askReferrals: { action: "Ask existing contacts for warm referrals — offer to reciprocate" },
  trackLeads: { action: "Track all leads in FocusOS Outreach Pipeline", tip: "Don\u2019t let contacts fall through the cracks" },
  closeDeal: { action: "Schedule intake meeting with your strongest prospect", tip: "Bring your compliance documentation to show readiness" },
};

export const PROVIDER_ROADMAPS: Partial<Record<ProviderTypeId, ProviderRoadmap>> = {
  "icf": {
    providerType: "icf",
    headline: "Get Your First ICF Resident in 30 Days",
    targetClient: "Individuals with intellectual disabilities needing 24-hour care",
    weeks: [
      { week: 1, title: "Foundation & Credentialing", days: "Days 1\u20137", tasks: [
        shared.buildProfile,
        { action: "Verify DODD certification is current and displayed" },
        { action: "Contact County Board SSAs to introduce your facility" },
        shared.prepDocs,
      ]},
      { week: 2, title: "Referral Outreach", days: "Days 8\u201314", tasks: [
        { action: "Visit 3\u20135 County Board offices in your region" },
        { action: "Connect with hospital discharge planners and social workers" },
        { action: "Attend a local DD stakeholder or provider meeting" },
        shared.googleBusiness,
      ]},
      { week: 3, title: "Pipeline Building", days: "Days 15\u201321", tasks: [
        shared.followUp,
        { action: "Offer a facility tour to SSAs and case managers" },
        { action: "Reach out to families through DD family support groups" },
        shared.trackLeads,
      ]},
      { week: 4, title: "Close & Onboard", days: "Days 22\u201330", tasks: [
        shared.closeDeal,
        { action: "Complete ISP documentation and admission paperwork" },
        { action: "Set up EVV and billing in FocusOS for the new resident" },
        shared.askReferrals,
      ]},
    ],
  },
  "group-home": {
    providerType: "group-home",
    headline: "Get Your First Group Home Resident in 30 Days",
    targetClient: "Individuals needing supported living in a residential setting",
    weeks: [
      { week: 1, title: "Licensing & Setup", days: "Days 1\u20137", tasks: [
        shared.buildProfile,
        { action: "Confirm residential license and fire/safety inspections are current" },
        { action: "Prepare a virtual or in-person home tour package" },
        shared.prepDocs,
      ]},
      { week: 2, title: "County Board Outreach", days: "Days 8\u201314", tasks: [
        { action: "Schedule meetings with 3\u20135 County Board SSAs" },
        { action: "Contact local adult protective services for referral opportunities" },
        { action: "Join local provider networking groups" },
        shared.googleBusiness,
      ]},
      { week: 3, title: "Build Relationships", days: "Days 15\u201321", tasks: [
        shared.followUp,
        { action: "Host an open house or virtual tour for referral sources" },
        { action: "Connect with other providers for mutual referral partnerships" },
        shared.trackLeads,
      ]},
      { week: 4, title: "Close & Onboard", days: "Days 22\u201330", tasks: [
        shared.closeDeal,
        { action: "Complete person-centered plan and move-in checklist" },
        { action: "Set up individual records and EVV in FocusOS" },
        shared.askReferrals,
      ]},
    ],
  },
  "shared-living": {
    providerType: "shared-living",
    headline: "Get Your First Shared Living Client in 30 Days",
    targetClient: "Individuals who benefit from living with a trained caregiver",
    weeks: [
      { week: 1, title: "Certification & Readiness", days: "Days 1\u20137", tasks: [
        shared.buildProfile,
        { action: "Verify shared living provider certification is active" },
        { action: "Prepare your home for compliance inspection (fire, safety, accessibility)" },
        shared.prepDocs,
      ]},
      { week: 2, title: "SSA & Case Manager Outreach", days: "Days 8\u201314", tasks: [
        { action: "Contact 5+ County Board SSAs to introduce your shared living program" },
        { action: "Highlight your unique value: home environment, personalized attention" },
        shared.joinAssociation,
        shared.googleBusiness,
      ]},
      { week: 3, title: "Matching Process", days: "Days 15\u201321", tasks: [
        shared.followUp,
        { action: "Participate in compatibility meetings with potential individuals" },
        { action: "Prepare your home for a meet-and-greet visit" },
        shared.trackLeads,
      ]},
      { week: 4, title: "Close & Transition", days: "Days 22\u201330", tasks: [
        shared.closeDeal,
        { action: "Complete ISP participation and transition planning" },
        { action: "Set up daily documentation and EVV in FocusOS" },
        shared.askReferrals,
      ]},
    ],
  },
  "agency-nonmed": {
    providerType: "agency-nonmed",
    headline: "Get Your First Home Care Client in 30 Days",
    targetClient: "Seniors and individuals needing non-medical home care services",
    weeks: [
      { week: 1, title: "Licensing & Staffing", days: "Days 1\u20137", tasks: [
        shared.buildProfile,
        { action: "Ensure state license and liability insurance are current" },
        { action: "Recruit and onboard 2\u20133 caregivers to be ready for referrals" },
        shared.prepDocs,
      ]},
      { week: 2, title: "MCO & Referral Network", days: "Days 8\u201314", tasks: [
        { action: "Apply for credentialing with 2\u20133 MCOs (Buckeye, CareSource, Molina)" },
        { action: "Connect with hospital discharge planners and home health agencies" },
        { action: "Register on care.com, aging.com, and local referral directories" },
        shared.googleBusiness,
      ]},
      { week: 3, title: "Community Marketing", days: "Days 15\u201321", tasks: [
        shared.followUp,
        { action: "Distribute flyers at senior centers, churches, and community centers" },
        { action: "Offer a free care consultation to generate leads" },
        shared.trackLeads,
      ]},
      { week: 4, title: "Close & Serve", days: "Days 22\u201330", tasks: [
        shared.closeDeal,
        { action: "Complete care plan and schedule first visits" },
        { action: "Set up caregiver assignments and EVV in FocusOS" },
        shared.askReferrals,
      ]},
    ],
  },
  "home-health": {
    providerType: "home-health",
    headline: "Get Your First Home Health Patient in 30 Days",
    targetClient: "Patients needing skilled nursing or therapy services at home",
    weeks: [
      { week: 1, title: "Credentialing & Compliance", days: "Days 1\u20137", tasks: [
        shared.buildProfile,
        { action: "Submit Medicare/Medicaid certification applications" },
        { action: "Begin MCO credentialing (Buckeye, CareSource, Molina, UHC)" },
        shared.prepDocs,
      ]},
      { week: 2, title: "Physician Outreach", days: "Days 8\u201314", tasks: [
        { action: "Visit 5\u201310 primary care and specialist physician offices" },
        { action: "Connect with hospital case managers and discharge planners" },
        { action: "Introduce your services to skilled nursing facilities" },
        shared.googleBusiness,
      ]},
      { week: 3, title: "Referral Pipeline", days: "Days 15\u201321", tasks: [
        shared.followUp,
        { action: "Attend medical professional networking events" },
        { action: "Launch a physician education lunch-and-learn" },
        shared.trackLeads,
      ]},
      { week: 4, title: "Close & Start Care", days: "Days 22\u201330", tasks: [
        shared.closeDeal,
        { action: "Complete Plan of Care (485) and obtain physician orders" },
        { action: "Set up patient records, EVV, and billing in FocusOS" },
        shared.askReferrals,
      ]},
    ],
  },
  "independent": {
    providerType: "independent",
    headline: "Get Your First Independent Provider Client in 30 Days",
    targetClient: "Individuals on self-directed waivers choosing their own provider",
    weeks: [
      { week: 1, title: "Provider Enrollment", days: "Days 1\u20137", tasks: [
        shared.buildProfile,
        { action: "Complete DODD independent provider enrollment" },
        { action: "Get background checks (BCI/FBI) and CPR/First Aid current" },
        shared.prepDocs,
      ]},
      { week: 2, title: "Self-Direction Network", days: "Days 8\u201314", tasks: [
        { action: "Contact 5+ County Board SSAs about self-directed waiver clients" },
        { action: "Connect with fiscal intermediaries (DODD FIs) for referrals" },
        { action: "Join self-advocacy and family support Facebook groups" },
        shared.googleBusiness,
      ]},
      { week: 3, title: "Direct Marketing", days: "Days 15\u201321", tasks: [
        shared.followUp,
        { action: "Post availability on DODD provider registry" },
        { action: "Attend DD family support group meetings" },
        shared.trackLeads,
      ]},
      { week: 4, title: "Close & Begin Services", days: "Days 22\u201330", tasks: [
        shared.closeDeal,
        { action: "Complete service agreement and ISP participation" },
        { action: "Set up EVV documentation in FocusOS" },
        shared.askReferrals,
      ]},
    ],
  },
  "youth-housing": {
    providerType: "youth-housing",
    headline: "Get Your First Youth Placement in 30 Days",
    targetClient: "Youth in foster care or QRTP programs needing residential placement",
    weeks: [
      { week: 1, title: "Licensing & QRTP Readiness", days: "Days 1\u20137", tasks: [
        shared.buildProfile,
        { action: "Confirm ODJFS foster care or QRTP licensing" },
        { action: "Ensure trauma-informed care training is completed for all staff" },
        shared.prepDocs,
      ]},
      { week: 2, title: "Agency & Court Outreach", days: "Days 8\u201314", tasks: [
        { action: "Contact 5+ county children\u2019s services agencies (PCSA)" },
        { action: "Introduce your program to juvenile court magistrates" },
        { action: "Connect with FCFC and multi-system youth coordinators" },
        shared.googleBusiness,
      ]},
      { week: 3, title: "Referral Development", days: "Days 15\u201321", tasks: [
        shared.followUp,
        { action: "Attend ODJFS or PCSAO provider information sessions" },
        { action: "Offer program presentations to referring agencies" },
        shared.trackLeads,
      ]},
      { week: 4, title: "Placement & Intake", days: "Days 22\u201330", tasks: [
        shared.closeDeal,
        { action: "Complete intake assessment and treatment planning" },
        { action: "Set up youth records and documentation in FocusOS" },
        shared.askReferrals,
      ]},
    ],
  },
  "money-manager": {
    providerType: "money-manager",
    headline: "Get Your First Money Management Client in 30 Days",
    targetClient: "Individuals needing representative payee or financial management services",
    weeks: [
      { week: 1, title: "Certification & Bonding", days: "Days 1\u20137", tasks: [
        shared.buildProfile,
        { action: "Ensure surety bond and liability insurance are active" },
        { action: "Complete representative payee certification (if applicable)" },
        shared.prepDocs,
      ]},
      { week: 2, title: "Referral Source Outreach", days: "Days 8\u201314", tasks: [
        { action: "Contact County Board SSAs about individuals needing money management" },
        { action: "Connect with social workers at Social Security offices" },
        { action: "Reach out to guardians and family advocacy groups" },
        shared.googleBusiness,
      ]},
      { week: 3, title: "Demonstrate Value", days: "Days 15\u201321", tasks: [
        shared.followUp,
        { action: "Prepare sample financial reports to show SSAs" },
        { action: "Offer a free initial financial assessment" },
        shared.trackLeads,
      ]},
      { week: 4, title: "Close & Onboard", days: "Days 22\u201330", tasks: [
        shared.closeDeal,
        { action: "Set up client financial accounts and reporting" },
        { action: "Configure expense tracking in FocusOS" },
        shared.askReferrals,
      ]},
    ],
  },
  "medical-transport": {
    providerType: "medical-transport",
    headline: "Get Your First NEMT Client in 30 Days",
    targetClient: "Medicaid members needing non-emergency medical transportation",
    weeks: [
      { week: 1, title: "Licensing & Fleet Prep", days: "Days 1\u20137", tasks: [
        shared.buildProfile,
        { action: "Verify NEMT license and vehicle inspections are current" },
        { action: "Ensure all drivers have required certifications" },
        shared.prepDocs,
      ]},
      { week: 2, title: "Broker & MCO Enrollment", days: "Days 8\u201314", tasks: [
        { action: "Apply with NEMT brokers (MTM, ModivCare, LogistiCare)" },
        { action: "Enroll as a provider with Medicaid MCOs" },
        { action: "Contact dialysis centers, clinics, and hospitals about contracts" },
        shared.googleBusiness,
      ]},
      { week: 3, title: "Route Building", days: "Days 15\u201321", tasks: [
        shared.followUp,
        { action: "Accept first trips from NEMT brokers to build reliability scores" },
        { action: "Market to senior living facilities and adult day programs" },
        shared.trackLeads,
      ]},
      { week: 4, title: "Scale & Optimize", days: "Days 22\u201330", tasks: [
        shared.closeDeal,
        { action: "Optimize route scheduling for efficiency" },
        { action: "Set up trip logging and EVV in FocusOS" },
        shared.askReferrals,
      ]},
    ],
  },
  "adult-day": {
    providerType: "adult-day",
    headline: "Get Your First Adult Day Client in 30 Days",
    targetClient: "Adults needing structured daytime activities and supervision",
    weeks: [
      { week: 1, title: "Licensing & Program Design", days: "Days 1\u20137", tasks: [
        shared.buildProfile,
        { action: "Confirm adult day program license is active" },
        { action: "Design a sample weekly activity schedule" },
        shared.prepDocs,
      ]},
      { week: 2, title: "Community Outreach", days: "Days 8\u201314", tasks: [
        { action: "Contact County Board SSAs and Area Agency on Aging" },
        { action: "Visit senior centers and community health centers" },
        { action: "Connect with family caregiver support groups" },
        shared.googleBusiness,
      ]},
      { week: 3, title: "Open House & Tours", days: "Days 15\u201321", tasks: [
        shared.followUp,
        { action: "Host an open house for families and referral sources" },
        { action: "Offer a free trial day for prospective clients" },
        shared.trackLeads,
      ]},
      { week: 4, title: "Enroll & Serve", days: "Days 22\u201330", tasks: [
        shared.closeDeal,
        { action: "Complete enrollment forms and ISP participation" },
        { action: "Set up attendance tracking and EVV in FocusOS" },
        shared.askReferrals,
      ]},
    ],
  },
  "consultant": {
    providerType: "consultant",
    headline: "Get Your First Consulting Client in 30 Days",
    targetClient: "HCBS agencies needing compliance, operations, or startup consulting",
    weeks: [
      { week: 1, title: "Positioning & Brand", days: "Days 1\u20137", tasks: [
        shared.buildProfile,
        { action: "Define your niche: compliance audits, startup guidance, or operational improvement" },
        { action: "Create a consulting services one-pager with pricing tiers" },
        shared.googleBusiness,
      ]},
      { week: 2, title: "Network Activation", days: "Days 8\u201314", tasks: [
        { action: "Reach out to 10+ agency owners in your professional network" },
        { action: "Post thought-leadership content on LinkedIn (compliance tips, industry updates)" },
        { action: "Attend OPRA, OACB, or similar association events" },
        shared.joinAssociation,
      ]},
      { week: 3, title: "Lead Generation", days: "Days 15\u201321", tasks: [
        shared.followUp,
        { action: "Offer a free 30-minute compliance audit to generate interest" },
        { action: "Ask for introductions from your strongest network contacts" },
        shared.trackLeads,
      ]},
      { week: 4, title: "Close & Deliver", days: "Days 22\u201330", tasks: [
        shared.closeDeal,
        { action: "Send a formal proposal with scope, timeline, and deliverables" },
        { action: "Set up the client in FocusOS Consultant CRM" },
        shared.askReferrals,
      ]},
    ],
  },
  "vocational-hab": {
    providerType: "vocational-hab",
    headline: "Get Your First Vocational Habilitation Client in 30 Days",
    targetClient: "Individuals with disabilities seeking employment training and job coaching",
    weeks: [
      { week: 1, title: "Certification & Program Design", days: "Days 1\u20137", tasks: [
        shared.buildProfile,
        { action: "Verify vocational habilitation provider certification" },
        { action: "Develop sample training curricula and job coaching plans" },
        shared.prepDocs,
      ]},
      { week: 2, title: "OOD & County Board Outreach", days: "Days 8\u201314", tasks: [
        { action: "Contact Opportunities for Ohioans with Disabilities (OOD) counselors" },
        { action: "Meet with County Board SSAs about employment-focused individuals" },
        { action: "Connect with local employers willing to partner on job placements" },
        shared.googleBusiness,
      ]},
      { week: 3, title: "Employer Partnerships", days: "Days 15\u201321", tasks: [
        shared.followUp,
        { action: "Secure 2\u20133 employer partnerships for job site placements" },
        { action: "Present your program at a DD stakeholder meeting" },
        shared.trackLeads,
      ]},
      { week: 4, title: "Enroll & Coach", days: "Days 22\u201330", tasks: [
        shared.closeDeal,
        { action: "Complete vocational assessment and employment plan" },
        { action: "Set up service documentation and billing in FocusOS" },
        shared.askReferrals,
      ]},
    ],
  },
};

/** Get the roadmap for a given provider type, with fallback to a generic version */
export function getRoadmapForProvider(providerType: ProviderTypeId | null): ProviderRoadmap {
  if (providerType && PROVIDER_ROADMAPS[providerType]) {
    return PROVIDER_ROADMAPS[providerType]!;
  }
  
  // Generic fallback
  return {
    providerType: "agency-nonmed",
    headline: "Get Your First Client in 30 Days",
    targetClient: "Individuals needing your services",
    weeks: [
      { week: 1, title: "Foundation", days: "Days 1\u20137", tasks: [
        shared.buildProfile,
        shared.prepDocs,
        shared.googleBusiness,
        { action: "Identify your top 5 referral sources" },
      ]},
      { week: 2, title: "Outreach", days: "Days 8\u201314", tasks: [
        shared.networkCounty,
        shared.joinAssociation,
        { action: "Visit 3\u20135 potential referral partners" },
        { action: "Register on relevant provider directories" },
      ]},
      { week: 3, title: "Pipeline", days: "Days 15\u201321", tasks: [
        shared.followUp,
        { action: "Host an informational session or open house" },
        { action: "Offer a free consultation or assessment" },
        shared.trackLeads,
      ]},
      { week: 4, title: "Close", days: "Days 22\u201330", tasks: [
        shared.closeDeal,
        { action: "Complete intake and onboarding documentation" },
        { action: "Set up client records in FocusOS" },
        shared.askReferrals,
      ]},
    ],
  };
}
