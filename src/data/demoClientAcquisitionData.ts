import { ProviderTypeId } from "@/constants/providerTypes";

export interface DemoCapacityListing {
  id: string;
  provider_type: ProviderTypeId;
  service_type: string;
  capacity_available: number;
  county: string;
  description: string;
  status: string;
  created_at: string;
}

export interface DemoReferralRequest {
  id: string;
  county_board_name: string;
  county: string;
  provider_type: ProviderTypeId;
  service_types: string[];
  capacity_needed: number;
  urgency: string;
  status: string;
  created_at: string;
}

export interface DemoServiceLead {
  id: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  service_type_needed: string;
  provider_type: ProviderTypeId;
  county: string;
  urgency: string;
  message: string;
  status: string;
  created_at: string;
}

export const DEMO_CAPACITY_LISTINGS: DemoCapacityListing[] = [
  {
    id: "demo-cap-1",
    provider_type: "group-home",
    service_type: "Residential Habilitation",
    capacity_available: 2,
    county: "Franklin",
    description: "Two openings in our fully-accessible group home. Staff trained in behavioral support. 24/7 nursing available.",
    status: "active",
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-cap-2",
    provider_type: "shared-living",
    service_type: "Shared Living",
    capacity_available: 1,
    county: "Cuyahoga",
    description: "Certified shared living provider with 10+ years experience. Private bedroom, community integration focus.",
    status: "active",
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-cap-3",
    provider_type: "adult-day",
    service_type: "Adult Day Services",
    capacity_available: 5,
    county: "Hamilton",
    description: "Day program with vocational training, art therapy, and community outings. Transportation included.",
    status: "active",
    created_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-cap-4",
    provider_type: "medical-transport",
    service_type: "Non-Emergency Medical Transportation",
    capacity_available: 10,
    county: "Montgomery",
    description: "Wheelchair-accessible fleet. Serving Dayton metro area. Medicaid-enrolled, same-day scheduling available.",
    status: "active",
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-cap-5",
    provider_type: "agency-nonmed",
    service_type: "Supported Employment",
    capacity_available: 3,
    county: "Summit",
    description: "Job coaching and placement services. Strong employer partnerships in retail and hospitality.",
    status: "active",
    created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export const DEMO_REFERRAL_REQUESTS: DemoReferralRequest[] = [
  {
    id: "demo-ref-1",
    county_board_name: "Franklin County Board of DD",
    county: "Franklin",
    provider_type: "group-home",
    service_types: ["Residential Habilitation", "Homemaker Personal Care"],
    capacity_needed: 3,
    urgency: "urgent",
    status: "pending",
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-ref-2",
    county_board_name: "Cuyahoga County Board of DD",
    county: "Cuyahoga",
    provider_type: "independent",
    service_types: ["Remote Support", "Community Integration"],
    capacity_needed: 2,
    urgency: "standard",
    status: "approved",
    created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-ref-3",
    county_board_name: "Hamilton County Board of DD",
    county: "Hamilton",
    provider_type: "home-health",
    service_types: ["Skilled Nursing", "Personal Care"],
    capacity_needed: 5,
    urgency: "immediate",
    status: "pending",
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-ref-4",
    county_board_name: "Lucas County Board of DD",
    county: "Lucas",
    provider_type: "adult-day",
    service_types: ["Adult Day Services", "Vocational Habilitation"],
    capacity_needed: 8,
    urgency: "standard",
    status: "pending",
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export const DEMO_SERVICE_LEADS: DemoServiceLead[] = [
  {
    id: "demo-lead-1",
    contact_name: "Maria Rodriguez",
    contact_email: "maria.r@email.com",
    contact_phone: "(614) 555-0123",
    service_type_needed: "Residential Habilitation",
    provider_type: "group-home",
    county: "Franklin",
    urgency: "urgent",
    message: "Looking for a group home for my adult son. He has autism and needs 24/7 support. Hoping to transition within 60 days.",
    status: "new",
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-lead-2",
    contact_name: "James Thompson (SSA)",
    contact_email: "j.thompson@fcbdd.org",
    contact_phone: "(614) 555-0456",
    service_type_needed: "Supported Employment",
    provider_type: "agency-nonmed",
    county: "Franklin",
    urgency: "standard",
    message: "Individual seeking job coaching. Strong interest in warehouse/logistics. Has own transportation.",
    status: "new",
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-lead-3",
    contact_name: "Linda Chen",
    contact_email: "lchen@email.com",
    contact_phone: "(216) 555-0789",
    service_type_needed: "Adult Day Services",
    provider_type: "adult-day",
    county: "Cuyahoga",
    urgency: "standard",
    message: "My mother needs daytime programming while I work. She enjoys art and social activities.",
    status: "contacted",
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-lead-4",
    contact_name: "Robert Williams",
    contact_email: "rwilliams@email.com",
    contact_phone: "(513) 555-0321",
    service_type_needed: "Medical Transportation",
    provider_type: "medical-transport",
    county: "Hamilton",
    urgency: "immediate",
    message: "Need reliable transportation to dialysis 3x/week. Wheelchair user. Current provider unreliable.",
    status: "new",
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-lead-5",
    contact_name: "Angela Davis (SSA)",
    contact_email: "a.davis@mcbdd.org",
    contact_phone: "(937) 555-0654",
    service_type_needed: "Shared Living",
    provider_type: "shared-living",
    county: "Montgomery",
    urgency: "urgent",
    message: "Urgent placement needed. Individual's current living situation ending. Prefer female provider.",
    status: "new",
    created_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-lead-6",
    contact_name: "Michael Johnson",
    contact_email: "mjohnson@email.com",
    contact_phone: "(419) 555-0987",
    service_type_needed: "Money Management",
    provider_type: "money-manager",
    county: "Lucas",
    urgency: "standard",
    message: "Looking for rep payee services for my brother. He receives SSI and needs help budgeting.",
    status: "contacted",
    created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

// Provider-specific client acquisition tips
export const PROVIDER_ACQUISITION_TIPS: Record<ProviderTypeId, { title: string; tips: string[] }> = {
  "group-home": {
    title: "Getting Clients for Group Homes",
    tips: [
      "Host open house events for families and SSAs to tour your home",
      "Build relationships with County Board transition coordinators",
      "Maintain an updated profile on the DODD Provider Search",
      "Network at Ohio Provider Resource Association (OPRA) events",
    ],
  },
  "icf": {
    title: "Getting Clients for ICF",
    tips: [
      "Partner with hospital discharge planners for complex care referrals",
      "Attend County Board quarterly provider meetings",
      "Highlight specialized medical capabilities in marketing",
      "Connect with Managed Care Organization care coordinators",
    ],
  },
  "shared-living": {
    title: "Getting Clients for Shared Living",
    tips: [
      "Create a video showcasing your home and daily routines",
      "Ask satisfied families to share testimonials",
      "Build strong relationships with SSAs in your county",
      "Attend family support group meetings to introduce yourself",
    ],
  },
  "independent": {
    title: "Getting Clients as an Independent Provider",
    tips: [
      "Network with agency providers who may need backup staff",
      "Maintain profiles on multiple County Board registries",
      "Specialize in underserved services (nights, weekends, rural)",
      "Join local DD advocacy organizations for visibility",
    ],
  },
  "agency-nonmed": {
    title: "Getting Clients for Agency Services",
    tips: [
      "Partner with County Boards on Supported Employment initiatives",
      "Develop employer relationships in growth industries",
      "Attend Opportunities for Ohioans with Disabilities (OOD) events",
      "Offer trial periods for new client matches",
    ],
  },
  "home-health": {
    title: "Getting Clients for Home Health",
    tips: [
      "Enroll with all Ohio Medicaid MCOs for broader referrals",
      "Build relationships with hospital case managers",
      "Partner with waiver providers who need nursing support",
      "Highlight bilingual staff availability in marketing",
    ],
  },
  "youth-housing": {
    title: "Getting Clients for Youth Housing (QRTP)",
    tips: [
      "Build strong relationships with PCSA caseworkers",
      "Attend ODJFS foster care summit and regional meetings",
      "Partner with community mental health centers",
      "Develop specialized programs (LGBTQ+, trafficking survivors)",
    ],
  },
  "money-manager": {
    title: "Getting Clients as a Money Manager",
    tips: [
      "Connect with Social Security Administration field offices",
      "Partner with DD providers who need rep payee referrals",
      "Attend guardianship court hearings to network",
      "Offer financial literacy workshops for families",
    ],
  },
  "medical-transport": {
    title: "Getting Clients for NEMT",
    tips: [
      "Host 'Fleet Demonstration Days' for case managers",
      "Enroll with all Medicaid MCO transportation brokers",
      "Partner with dialysis centers and cancer treatment facilities",
      "Offer same-day scheduling as a competitive advantage",
    ],
  },
  "adult-day": {
    title: "Getting Clients for Adult Day Services",
    tips: [
      "Host community open house events with activity demos",
      "Partner with home care agencies for wraparound services",
      "Connect with Area Agencies on Aging for PASSPORT referrals",
      "Showcase programming through social media and videos",
    ],
  },
};

export const CLIENT_ACQUISITION_TTS_SCRIPT = `Welcome to the Client Acquisition Marketplace. This is your central hub for finding new clients and growing your HCBS agency.

The marketplace has three main sections:

First, the Capacity Board. Here you post your available openings so County Boards and SSAs can find you when they have individuals seeking services. Be specific about your location, capacity, and any specializations.

Second, Referral Requests. This section lets you formally request referrals from specific County Boards. You can specify the services you provide, the number of referrals you're seeking, and the urgency level.

Third, Lead Management. Families and Service & Support Administrators can submit inquiries directly to you. Track these leads, mark them as contacted, and convert them to clients.

To get the best results, select your provider type at the top of the page. This will show you customized client acquisition strategies tailored to your specific service type.

Tips for success: Keep your capacity listings updated, respond to leads within 24 hours, and build relationships with County Board staff through consistent communication.`;
