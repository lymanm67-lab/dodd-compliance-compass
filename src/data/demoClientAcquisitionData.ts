import type { ProviderTypeId, ServiceProviderTypeId } from "@/constants/providerTypes";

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
  // Group Home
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
    id: "demo-cap-1b",
    provider_type: "group-home",
    service_type: "Residential Habilitation",
    capacity_available: 1,
    county: "Lucas",
    description: "Single opening in community-based group home. Specializing in autism spectrum support.",
    status: "active",
    created_at: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
  },
  // Shared Living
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
    id: "demo-cap-2b",
    provider_type: "shared-living",
    service_type: "Shared Living",
    capacity_available: 1,
    county: "Summit",
    description: "Family home environment with pet-friendly setting. Experience with individuals who use wheelchairs.",
    status: "active",
    created_at: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
  },
  // Adult Day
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
    id: "demo-cap-3b",
    provider_type: "adult-day",
    service_type: "Adult Day Services",
    capacity_available: 8,
    county: "Franklin",
    description: "Structured day program focusing on life skills and social activities. Nurse on staff.",
    status: "active",
    created_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  // Medical Transport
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
    id: "demo-cap-4b",
    provider_type: "medical-transport",
    service_type: "Non-Emergency Medical Transportation",
    capacity_available: 15,
    county: "Cuyahoga",
    description: "Large fleet serving Greater Cleveland. Stretcher and bariatric transport available.",
    status: "active",
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  // Agency Non-Medical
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
  {
    id: "demo-cap-5b",
    provider_type: "agency-nonmed",
    service_type: "Homemaker Personal Care",
    capacity_available: 6,
    county: "Franklin",
    description: "Personal care services with flexible scheduling. Trained DSPs available for complex needs.",
    status: "active",
    created_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
  },
  // ICF
  {
    id: "demo-cap-6",
    provider_type: "icf",
    service_type: "ICF/IID Residential",
    capacity_available: 2,
    county: "Franklin",
    description: "ICF with 24/7 nursing and behavioral support. Specialized in complex medical needs.",
    status: "active",
    created_at: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-cap-6b",
    provider_type: "icf",
    service_type: "ICF/IID Residential",
    capacity_available: 1,
    county: "Hamilton",
    description: "Small ICF with person-centered approach. Active day programming included.",
    status: "active",
    created_at: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000).toISOString(),
  },
  // Independent Provider
  {
    id: "demo-cap-7",
    provider_type: "independent",
    service_type: "Remote Support",
    capacity_available: 4,
    county: "Franklin",
    description: "Experienced independent provider offering remote support monitoring. Available nights and weekends.",
    status: "active",
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-cap-7b",
    provider_type: "independent",
    service_type: "Community Integration",
    capacity_available: 2,
    county: "Montgomery",
    description: "Independent provider specializing in community outings and skill building.",
    status: "active",
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  // Home Health
  {
    id: "demo-cap-8",
    provider_type: "home-health",
    service_type: "Skilled Nursing",
    capacity_available: 3,
    county: "Cuyahoga",
    description: "RN and LPN services for home-based care. G-tube, trach, and wound care trained.",
    status: "active",
    created_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-cap-8b",
    provider_type: "home-health",
    service_type: "Personal Care",
    capacity_available: 5,
    county: "Lucas",
    description: "Home health aides available for ADL support. Bilingual staff (Spanish/English).",
    status: "active",
    created_at: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
  },
  // Youth Housing (QRTP)
  {
    id: "demo-cap-9",
    provider_type: "youth-housing",
    service_type: "QRTP Residential",
    capacity_available: 2,
    county: "Franklin",
    description: "Qualified Residential Treatment Program for youth with trauma histories. Trauma-informed care model.",
    status: "active",
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-cap-9b",
    provider_type: "youth-housing",
    service_type: "QRTP Residential",
    capacity_available: 3,
    county: "Hamilton",
    description: "QRTP specializing in LGBTQ+ youth. On-site therapist and family reunification services.",
    status: "active",
    created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
  },
  // Money Manager
  {
    id: "demo-cap-10",
    provider_type: "money-manager",
    service_type: "Representative Payee",
    capacity_available: 10,
    county: "Franklin",
    description: "Certified rep payee with capacity for new beneficiaries. Monthly reporting and budgeting assistance.",
    status: "active",
    created_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-cap-10b",
    provider_type: "money-manager",
    service_type: "Financial Coaching",
    capacity_available: 8,
    county: "Cuyahoga",
    description: "Money management and financial literacy services. Experience with SSI/SSDI beneficiaries.",
    status: "active",
    created_at: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export const DEMO_REFERRAL_REQUESTS: DemoReferralRequest[] = [
  // Group Home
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
    id: "demo-ref-1b",
    county_board_name: "Summit County Board of DD",
    county: "Summit",
    provider_type: "group-home",
    service_types: ["Residential Habilitation"],
    capacity_needed: 2,
    urgency: "standard",
    status: "approved",
    created_at: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
  },
  // Independent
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
    id: "demo-ref-2b",
    county_board_name: "Montgomery County Board of DD",
    county: "Montgomery",
    provider_type: "independent",
    service_types: ["Homemaker Personal Care"],
    capacity_needed: 4,
    urgency: "urgent",
    status: "pending",
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  // Home Health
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
    id: "demo-ref-3b",
    county_board_name: "Franklin County Board of DD",
    county: "Franklin",
    provider_type: "home-health",
    service_types: ["Skilled Nursing"],
    capacity_needed: 2,
    urgency: "standard",
    status: "approved",
    created_at: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
  },
  // Adult Day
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
  {
    id: "demo-ref-4b",
    county_board_name: "Cuyahoga County Board of DD",
    county: "Cuyahoga",
    provider_type: "adult-day",
    service_types: ["Adult Day Services"],
    capacity_needed: 6,
    urgency: "urgent",
    status: "pending",
    created_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  // Shared Living
  {
    id: "demo-ref-5",
    county_board_name: "Montgomery County Board of DD",
    county: "Montgomery",
    provider_type: "shared-living",
    service_types: ["Shared Living"],
    capacity_needed: 1,
    urgency: "urgent",
    status: "pending",
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-ref-5b",
    county_board_name: "Summit County Board of DD",
    county: "Summit",
    provider_type: "shared-living",
    service_types: ["Shared Living"],
    capacity_needed: 2,
    urgency: "standard",
    status: "approved",
    created_at: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
  },
  // ICF
  {
    id: "demo-ref-6",
    county_board_name: "Franklin County Board of DD",
    county: "Franklin",
    provider_type: "icf",
    service_types: ["ICF/IID Residential"],
    capacity_needed: 2,
    urgency: "immediate",
    status: "pending",
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-ref-6b",
    county_board_name: "Hamilton County Board of DD",
    county: "Hamilton",
    provider_type: "icf",
    service_types: ["ICF/IID Residential"],
    capacity_needed: 1,
    urgency: "standard",
    status: "approved",
    created_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
  },
  // Agency Non-Medical
  {
    id: "demo-ref-7",
    county_board_name: "Cuyahoga County Board of DD",
    county: "Cuyahoga",
    provider_type: "agency-nonmed",
    service_types: ["Supported Employment", "Vocational Habilitation"],
    capacity_needed: 5,
    urgency: "standard",
    status: "pending",
    created_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-ref-7b",
    county_board_name: "Lucas County Board of DD",
    county: "Lucas",
    provider_type: "agency-nonmed",
    service_types: ["Homemaker Personal Care"],
    capacity_needed: 4,
    urgency: "urgent",
    status: "pending",
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  // Medical Transport
  {
    id: "demo-ref-8",
    county_board_name: "Hamilton County Board of DD",
    county: "Hamilton",
    provider_type: "medical-transport",
    service_types: ["Non-Emergency Medical Transportation"],
    capacity_needed: 10,
    urgency: "standard",
    status: "approved",
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-ref-8b",
    county_board_name: "Franklin County Board of DD",
    county: "Franklin",
    provider_type: "medical-transport",
    service_types: ["Non-Emergency Medical Transportation"],
    capacity_needed: 8,
    urgency: "urgent",
    status: "pending",
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  // Youth Housing
  {
    id: "demo-ref-9",
    county_board_name: "Franklin County PCSA",
    county: "Franklin",
    provider_type: "youth-housing",
    service_types: ["QRTP Residential"],
    capacity_needed: 3,
    urgency: "immediate",
    status: "pending",
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-ref-9b",
    county_board_name: "Cuyahoga County PCSA",
    county: "Cuyahoga",
    provider_type: "youth-housing",
    service_types: ["QRTP Residential"],
    capacity_needed: 2,
    urgency: "urgent",
    status: "pending",
    created_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  // Money Manager
  {
    id: "demo-ref-10",
    county_board_name: "Montgomery County Board of DD",
    county: "Montgomery",
    provider_type: "money-manager",
    service_types: ["Representative Payee"],
    capacity_needed: 5,
    urgency: "standard",
    status: "approved",
    created_at: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-ref-10b",
    county_board_name: "Lucas County Board of DD",
    county: "Lucas",
    provider_type: "money-manager",
    service_types: ["Financial Coaching", "Representative Payee"],
    capacity_needed: 8,
    urgency: "standard",
    status: "pending",
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export const DEMO_SERVICE_LEADS: DemoServiceLead[] = [
  // Group Home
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
    id: "demo-lead-1b",
    contact_name: "Sarah Miller (SSA)",
    contact_email: "s.miller@scbdd.org",
    contact_phone: "(330) 555-0234",
    service_type_needed: "Residential Habilitation",
    provider_type: "group-home",
    county: "Summit",
    urgency: "standard",
    message: "Individual aging out of foster care needs residential placement. Good community integration skills.",
    status: "contacted",
    created_at: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
  },
  // Agency Non-Medical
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
    id: "demo-lead-2b",
    contact_name: "Patricia Brown",
    contact_email: "pbrown@email.com",
    contact_phone: "(419) 555-0567",
    service_type_needed: "Homemaker Personal Care",
    provider_type: "agency-nonmed",
    county: "Lucas",
    urgency: "urgent",
    message: "Need HPC services for my daughter. Previous agency just closed. Need coverage starting next week.",
    status: "new",
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  // Adult Day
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
    id: "demo-lead-3b",
    contact_name: "David Park (SSA)",
    contact_email: "d.park@hcbdd.org",
    contact_phone: "(513) 555-0678",
    service_type_needed: "Adult Day Services",
    provider_type: "adult-day",
    county: "Hamilton",
    urgency: "standard",
    message: "Looking for vocational day program for individual interested in food service career path.",
    status: "new",
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  // Medical Transport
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
    id: "demo-lead-4b",
    contact_name: "Carol Anderson (SSA)",
    contact_email: "c.anderson@mcbdd.org",
    contact_phone: "(937) 555-0432",
    service_type_needed: "Medical Transportation",
    provider_type: "medical-transport",
    county: "Montgomery",
    urgency: "standard",
    message: "Individual needs stretcher transport for weekly outpatient therapy. Currently using ambulance services.",
    status: "contacted",
    created_at: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
  },
  // Shared Living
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
    id: "demo-lead-5b",
    contact_name: "Thomas Wright",
    contact_email: "twright@email.com",
    contact_phone: "(216) 555-0765",
    service_type_needed: "Shared Living",
    provider_type: "shared-living",
    county: "Cuyahoga",
    urgency: "standard",
    message: "Looking for shared living for my sister. She's independent with ADLs but needs overnight supervision.",
    status: "new",
    created_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
  },
  // Money Manager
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
  {
    id: "demo-lead-6b",
    contact_name: "Jennifer Lee (SSA)",
    contact_email: "j.lee@fcbdd.org",
    contact_phone: "(614) 555-0876",
    service_type_needed: "Representative Payee",
    provider_type: "money-manager",
    county: "Franklin",
    urgency: "urgent",
    message: "Current rep payee resigned. Need immediate replacement for individual receiving SSDI.",
    status: "new",
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  // ICF
  {
    id: "demo-lead-7",
    contact_name: "Dr. Rebecca Stone",
    contact_email: "rstone@hospital.org",
    contact_phone: "(614) 555-0111",
    service_type_needed: "ICF/IID Residential",
    provider_type: "icf",
    county: "Franklin",
    urgency: "immediate",
    message: "Hospital discharge planning for individual with complex medical needs. Requires 24/7 nursing.",
    status: "new",
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-lead-7b",
    contact_name: "Mark Taylor (SSA)",
    contact_email: "m.taylor@hcbdd.org",
    contact_phone: "(513) 555-0222",
    service_type_needed: "ICF/IID Residential",
    provider_type: "icf",
    county: "Hamilton",
    urgency: "standard",
    message: "Family seeking ICF placement for adult child. Current caregivers aging and unable to continue.",
    status: "contacted",
    created_at: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000).toISOString(),
  },
  // Independent Provider
  {
    id: "demo-lead-8",
    contact_name: "Karen White (SSA)",
    contact_email: "k.white@ccbdd.org",
    contact_phone: "(216) 555-0333",
    service_type_needed: "Remote Support",
    provider_type: "independent",
    county: "Cuyahoga",
    urgency: "standard",
    message: "Individual living independently needs remote support monitoring. Evenings and weekends preferred.",
    status: "new",
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-lead-8b",
    contact_name: "Steven Garcia",
    contact_email: "sgarcia@email.com",
    contact_phone: "(937) 555-0444",
    service_type_needed: "Community Integration",
    provider_type: "independent",
    county: "Montgomery",
    urgency: "standard",
    message: "Looking for independent provider to help my son access community activities. Flexible schedule.",
    status: "contacted",
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  // Home Health
  {
    id: "demo-lead-9",
    contact_name: "Nancy Moore (SSA)",
    contact_email: "n.moore@lcbdd.org",
    contact_phone: "(419) 555-0555",
    service_type_needed: "Skilled Nursing",
    provider_type: "home-health",
    county: "Lucas",
    urgency: "urgent",
    message: "Individual needs skilled nursing for G-tube care. Current provider losing staff.",
    status: "new",
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-lead-9b",
    contact_name: "Elizabeth Clark",
    contact_email: "eclark@email.com",
    contact_phone: "(513) 555-0666",
    service_type_needed: "Personal Care",
    provider_type: "home-health",
    county: "Hamilton",
    urgency: "standard",
    message: "Need home health aide for ADL assistance. Mornings preferred, 3 hours daily.",
    status: "new",
    created_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  // Youth Housing
  {
    id: "demo-lead-10",
    contact_name: "Rachel Adams (PCSA)",
    contact_email: "r.adams@jfs.ohio.gov",
    contact_phone: "(614) 555-0777",
    service_type_needed: "QRTP Residential",
    provider_type: "youth-housing",
    county: "Franklin",
    urgency: "immediate",
    message: "16-year-old with trauma history needs QRTP placement. Current foster placement disrupted.",
    status: "new",
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-lead-10b",
    contact_name: "Daniel Martinez (PCSA)",
    contact_email: "d.martinez@jfs.ohio.gov",
    contact_phone: "(216) 555-0888",
    service_type_needed: "QRTP Residential",
    provider_type: "youth-housing",
    county: "Cuyahoga",
    urgency: "urgent",
    message: "Sibling group (2) needs placement together. Both have IDD diagnoses. Ages 14 and 16.",
    status: "contacted",
    created_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

// Provider-specific client acquisition tips
export const PROVIDER_ACQUISITION_TIPS: Record<ServiceProviderTypeId, { title: string; tips: string[] }> = {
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
  "vocational-hab": {
    title: "Getting Clients for Vocational Habilitation",
    tips: [
      "Partner with school districts for transition-age referrals",
      "Build relationships with OOD vocational rehabilitation counselors",
      "Showcase employment placement success rates to SSAs",
      "Develop employer partnerships for community-based job sites",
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
