import type { ProviderTypeId, ServiceProviderTypeId } from "@/constants/providerTypes";

// Provider-specific client acquisition strategies
export const PROVIDER_CLIENT_STRATEGIES: Record<ServiceProviderTypeId, {
  primarySources: string[];
  keyRelationships: string[];
  marketingTips: string[];
  ttsScript: string;
}> = {
  "group-home": {
    primarySources: [
      "County Board SSAs with residential caseloads",
      "Hospital discharge planners",
      "Other providers with full census (waitlist referrals)",
      "Family support groups seeking residential options"
    ],
    keyRelationships: [
      "County Board residential coordinators",
      "Hospital social workers",
      "Guardian/family advocacy groups",
      "Other group home providers (for referral overflow)"
    ],
    marketingTips: [
      "Highlight unique features: accessibility, location, programming",
      "Offer tours to SSAs and families",
      "Build reputation through quality outcomes with first residents",
      "Network at County Board provider meetings"
    ],
    ttsScript: "For Group Homes, your primary client sources are County Board SSAs with residential caseloads, hospital discharge planners, and providers with full census who can refer overflow. Build relationships with residential coordinators and offer facility tours. Your reputation with first residents will drive future referrals."
  },
  "icf": {
    primarySources: [
      "Hospital discharge planners for individuals needing 24/7 medical oversight",
      "County Boards seeking ICF-level care placements",
      "Other ICFs with census limitations",
      "Nursing facilities looking to transition individuals to community settings"
    ],
    keyRelationships: [
      "Hospital case managers and social workers",
      "County Board medical service coordinators",
      "Nursing home administrators",
      "Physicians serving DD population"
    ],
    marketingTips: [
      "Emphasize clinical capabilities and medical oversight",
      "Build relationships with local hospitals",
      "Highlight active treatment programming",
      "Network with nursing facilities for appropriate transitions"
    ],
    ttsScript: "For ICFs, focus on hospital discharge planners and County Boards seeking ICF-level care. Build strong relationships with hospital case managers and physicians. Emphasize your clinical capabilities and active treatment programming when marketing."
  },
  "shared-living": {
    primarySources: [
      "County Board SSAs seeking family-based placements",
      "Individuals/families preferring home-like settings over facilities",
      "Transition-age youth aging out of family homes",
      "Group home providers for individuals seeking smaller settings"
    ],
    keyRelationships: [
      "County Board family support coordinators",
      "Self-advocacy organizations",
      "Parent support groups",
      "Transition coordinators in school districts"
    ],
    marketingTips: [
      "Highlight the family-centered, home-like environment",
      "Share success stories (with permission) of current placements",
      "Attend family support group meetings",
      "Network with self-advocates who can speak to the model"
    ],
    ttsScript: "For Shared Living, target SSAs seeking family-based placements and families preferring home-like settings. Build relationships with family support coordinators and self-advocacy organizations. The personal, home-like environment is your key differentiator."
  },
  "independent": {
    primarySources: [
      "County Board SSAs with individuals seeking specific provider relationships",
      "Families wanting consistent, dedicated support",
      "Other providers who can't meet specific scheduling needs",
      "Word-of-mouth from satisfied families"
    ],
    keyRelationships: [
      "County Board SSAs in your service area",
      "Family support coordinators",
      "Other independent providers (for coverage and referrals)",
      "Local disability advocacy groups"
    ],
    marketingTips: [
      "Emphasize your personal, consistent approach",
      "Highlight flexibility in scheduling",
      "Build reputation through quality service",
      "Network with other independents for mutual support"
    ],
    ttsScript: "As an Independent Provider, your strength is personal, consistent relationships. Target SSAs with individuals seeking dedicated support and families wanting reliability. Word-of-mouth from satisfied families will be your best marketing."
  },
  "agency-nonmed": {
    primarySources: [
      "County Board SSAs across multiple caseloads",
      "MCO care coordinators",
      "Hospital discharge planners",
      "School transition coordinators"
    ],
    keyRelationships: [
      "County Board provider relations staff",
      "MCO provider relations representatives",
      "Hospital social work departments",
      "Transition coordinators in local school districts"
    ],
    marketingTips: [
      "Register on all County Board provider directories",
      "Attend MCO provider meetings and trainings",
      "Offer to present at family/guardian meetings",
      "Develop specialty areas to differentiate from competitors"
    ],
    ttsScript: "For Agency Providers, build relationships with County Board SSAs across multiple caseloads and MCO care coordinators. Register on provider directories, attend MCO meetings, and develop specialty areas that differentiate you from competitors."
  },
  "home-health": {
    primarySources: [
      "MCO care coordinators and case managers",
      "Hospital discharge planners",
      "Physician offices and clinics",
      "Skilled nursing facilities for step-down care"
    ],
    keyRelationships: [
      "MCO provider relations and care management teams",
      "Hospital case management departments",
      "Primary care physicians serving DD population",
      "SNF discharge planners"
    ],
    marketingTips: [
      "Emphasize clinical competencies and response times",
      "Build direct relationships with physician offices",
      "Offer in-service education to referral sources",
      "Track and communicate patient outcomes"
    ],
    ttsScript: "For Home Health, MCO care coordinators and hospital discharge planners are your primary referral sources. Build strong relationships with physician offices and offer in-service education. Clinical competency and response times differentiate you."
  },
  "youth-housing": {
    primarySources: [
      "PCSA caseworkers and placement coordinators",
      "Juvenile court systems",
      "Mental health agencies serving youth",
      "School districts with students in foster care"
    ],
    keyRelationships: [
      "PCSA placement supervisors and caseworkers",
      "Juvenile court intake officers",
      "Children's mental health providers",
      "Foster care recruitment specialists"
    ],
    marketingTips: [
      "Build PCSA relationships 12+ months before opening",
      "Attend child welfare conferences and trainings",
      "Offer training presentations on trauma-informed care",
      "Highlight therapeutic programming and outcomes"
    ],
    ttsScript: "For Youth Housing, PCSA relationships are everything. Build connections with placement coordinators and caseworkers 12 or more months before opening. Attend child welfare conferences and highlight your trauma-informed care approach."
  },
  "money-manager": {
    primarySources: [
      "County Board SSAs identifying individuals needing financial support",
      "Adult Protective Services",
      "Social Security Administration referrals",
      "Family members seeking help for loved ones"
    ],
    keyRelationships: [
      "County Board SSAs focused on independent living",
      "Adult Protective Services workers",
      "Social Security Administration field offices",
      "Guardian advocacy organizations"
    ],
    marketingTips: [
      "Build reputation through meticulous, transparent practices",
      "Offer educational presentations on financial exploitation prevention",
      "Network with guardianship attorneys",
      "Provide references from current clients/families"
    ],
    ttsScript: "For Money Managers, build relationships with SSAs focused on independent living and Adult Protective Services. Your reputation for meticulous, transparent practices is your best marketing. Offer presentations on financial exploitation prevention."
  },
  "medical-transport": {
    primarySources: [
      "MCO transportation coordinators",
      "Adult day programs needing transport",
      "Hospital discharge programs",
      "Dialysis centers and medical clinics"
    ],
    keyRelationships: [
      "MCO transportation departments",
      "Adult day center administrators",
      "Hospital patient transport coordinators",
      "Dialysis center social workers"
    ],
    marketingTips: [
      "Emphasize reliability and on-time performance",
      "Highlight wheelchair accessibility capabilities",
      "Build relationships with multiple MCOs",
      "Offer competitive rates for recurring routes"
    ],
    ttsScript: "For Medical Transportation, MCO transportation coordinators are your primary contract source. Build relationships with adult day programs and dialysis centers for recurring routes. Reliability and on-time performance are your key differentiators."
  },
  "adult-day": {
    primarySources: [
      "County Board SSAs seeking day programming",
      "MCO care coordinators",
      "Family caregivers needing respite",
      "Hospital discharge planners for rehabilitation transitions"
    ],
    keyRelationships: [
      "County Board day services coordinators",
      "MCO provider relations teams",
      "Caregiver support groups",
      "Senior centers and community organizations"
    ],
    marketingTips: [
      "Highlight programming and activities",
      "Offer tours and trial days for prospective participants",
      "Build relationships with family caregiver groups",
      "Partner with senior centers for community visibility"
    ],
    ttsScript: "For Adult Day Services, target County Board SSAs seeking day programming and family caregivers needing respite. Offer tours and trial days. Your programming and activities are your key selling points."
  },
  "vocational-hab": {
    primarySources: [
      "County Board SSAs managing transition-age youth",
      "Schools and transition coordinators (ages 18-22)",
      "Opportunities for Ohioans with Disabilities (OOD)",
      "MCO employment services coordinators"
    ],
    keyRelationships: [
      "School district transition coordinators",
      "OOD vocational rehabilitation counselors",
      "County Board employment services managers",
      "Local employers open to supported employment"
    ],
    marketingTips: [
      "Showcase participant success stories and employment outcomes",
      "Partner with local businesses for job placement sites",
      "Attend school IEP transition meetings as a resource",
      "Highlight your job coaching and skills training certifications"
    ],
    ttsScript: "For Vocational Habilitation, focus on school transition coordinators and O-O-D vocational rehab counselors. Showcase employment outcomes and build relationships with local employers. Your placement rate is your best marketing tool."
  }
};

// Provider-specific networking organizations
export const PROVIDER_NETWORKING_ORGS: Record<ServiceProviderTypeId, Array<{
  name: string;
  description: string;
  website: string;
  relevance: string;
}>> = {
  "group-home": [
    { name: "Ohio Provider Resource Association (OPRA)", description: "Leading voice for DD providers", website: "https://www.opra.org", relevance: "Essential for advocacy and compliance updates" },
    { name: "OACBDD", description: "Ohio Association of County Boards", website: "https://www.oacbdd.org", relevance: "County Board contacts and referral relationships" },
    { name: "Ohio Residential Care Association", description: "Residential provider network", website: "https://www.ohca.org", relevance: "Residential-specific training and resources" }
  ],
  "icf": [
    { name: "Ohio Health Care Association (OHCA)", description: "Long-term care provider association", website: "https://www.ohca.org", relevance: "ICF-specific regulations and training" },
    { name: "American Health Care Association (AHCA)", description: "National long-term care association", website: "https://www.ahcancal.org", relevance: "Federal ICF policy and best practices" },
    { name: "OPRA", description: "Ohio Provider Resource Association", website: "https://www.opra.org", relevance: "DD-specific advocacy and compliance" }
  ],
  "shared-living": [
    { name: "OPRA", description: "Ohio Provider Resource Association", website: "https://www.opra.org", relevance: "Shared Living policy updates and advocacy" },
    { name: "NACBHDD", description: "National Association of County Boards", website: "https://www.nacbhdd.org", relevance: "Best practices in family-based care" },
    { name: "The Arc of Ohio", description: "Disability advocacy organization", website: "https://www.thearcofohio.org", relevance: "Family support resources and networking" }
  ],
  "independent": [
    { name: "NADSP", description: "National Alliance for Direct Support Professionals", website: "https://www.nadsp.org", relevance: "Professional development and certification" },
    { name: "OPRA", description: "Ohio Provider Resource Association", website: "https://www.opra.org", relevance: "Independent provider resources" },
    { name: "Local Independent Provider Networks", description: "Regional provider groups", website: "", relevance: "Peer support and coverage arrangements" }
  ],
  "agency-nonmed": [
    { name: "OPRA", description: "Ohio Provider Resource Association", website: "https://www.opra.org", relevance: "Primary advocacy organization for DD agencies" },
    { name: "ANCOR", description: "American Network of Community Options", website: "https://www.ancor.org", relevance: "National advocacy and best practices" },
    { name: "OACBDD", description: "Ohio Association of County Boards", website: "https://www.oacbdd.org", relevance: "County Board relationships and policy updates" }
  ],
  "home-health": [
    { name: "Ohio Council for Home Care & Hospice", description: "Home health industry association", website: "https://www.ochch.org", relevance: "Home health-specific regulations and advocacy" },
    { name: "National Association for Home Care & Hospice (NAHC)", description: "National home care association", website: "https://www.nahc.org", relevance: "Federal policy and industry standards" },
    { name: "Ohio Department of Health", description: "State licensing agency", website: "https://odh.ohio.gov", relevance: "Licensure requirements and updates" }
  ],
  "youth-housing": [
    { name: "Public Children Services Association of Ohio (PCSAO)", description: "Child welfare association", website: "https://www.pcsao.org", relevance: "PCSA relationships and policy updates" },
    { name: "Ohio Children's Alliance", description: "Youth services provider network", website: "https://www.ohiochildrensalliance.org", relevance: "QRTP-specific resources and advocacy" },
    { name: "Child Welfare League of America", description: "National child welfare organization", website: "https://www.cwla.org", relevance: "Best practices and accreditation support" }
  ],
  "money-manager": [
    { name: "National Disability Rights Network", description: "Disability rights organization", website: "https://www.ndrn.org", relevance: "Financial rights and exploitation prevention" },
    { name: "Social Security Administration", description: "Federal benefits agency", website: "https://www.ssa.gov", relevance: "Rep payee requirements and resources" },
    { name: "OPRA", description: "Ohio Provider Resource Association", website: "https://www.opra.org", relevance: "Money management service policies" }
  ],
  "medical-transport": [
    { name: "Ohio Public Transit Association", description: "Transit provider association", website: "https://www.ohiopublictransit.org", relevance: "Transportation policy and networking" },
    { name: "Community Transportation Association of America", description: "National transit association", website: "https://ctaa.org", relevance: "NEMT best practices and standards" },
    { name: "PUCO", description: "Public Utilities Commission of Ohio", website: "https://puco.ohio.gov", relevance: "Licensure and compliance requirements" }
  ],
  "adult-day": [
    { name: "Ohio Adult Day Services Association", description: "Adult day provider network", website: "https://www.leadingageohio.org", relevance: "Adult day-specific training and advocacy" },
    { name: "LeadingAge Ohio", description: "Aging services association", website: "https://www.leadingageohio.org", relevance: "Resources for serving aging populations" },
    { name: "National Adult Day Services Association", description: "National adult day organization", website: "https://www.nadsa.org", relevance: "Best practices and program standards" }
  ],
  "vocational-hab": [
    { name: "OPRA", description: "Ohio Provider Resource Association", website: "https://www.opra.org", relevance: "DD provider advocacy and vocational service policies" },
    { name: "Opportunities for Ohioans with Disabilities (OOD)", description: "State vocational rehab agency", website: "https://ood.ohio.gov", relevance: "Vocational rehabilitation partnerships and referrals" },
    { name: "APSE Ohio Chapter", description: "Association of People Supporting Employment First", website: "https://apse.org", relevance: "Supported employment best practices and networking" }
  ]
};
