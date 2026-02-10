import { ServiceProviderTypeId } from "@/constants/providerTypes";
import { Users, FileWarning, Clock, ShieldAlert, Car, Wallet, Sun, Heart, School, Briefcase } from "lucide-react";
import type { LucideIcon } from "lucide-react";

// ─── Types ───────────────────────────────────────────────────
export interface ProviderScenario {
  icon: LucideIcon;
  title: string;
  setting: string;
  story: string;
  impact: string;
  lesson: string;
}

export interface ProviderExampleCategory {
  category: string;
  examples: string[];
}

export interface ProviderKnowledgeLossData {
  providerType: ServiceProviderTypeId;
  keyRolesAtRisk: string[];
  criticalKnowledgeAreas: string[];
  avgTurnoverRate: number; // industry average for this type
  typicalStaffCount: { low: number; high: number };
  scenarios: ProviderScenario[];
  examples: ProviderExampleCategory[];
  ttsScript: string;
}

// ─── Provider-Specific Data ──────────────────────────────────

export const PROVIDER_KNOWLEDGE_LOSS_DATA: Record<ServiceProviderTypeId, ProviderKnowledgeLossData> = {
  "icf": {
    providerType: "icf",
    keyRolesAtRisk: ["Nurse (RN/LPN)", "Lead DSP", "Dietary Aide", "QIDP", "Maintenance Staff"],
    criticalKnowledgeAreas: ["Medication administration protocols", "Individual dietary plans", "Behavioral intervention strategies", "Active treatment documentation", "ICF survey preparation procedures"],
    avgTurnoverRate: 45,
    typicalStaffCount: { low: 25, high: 60 },
    scenarios: [
      {
        icon: Users,
        title: "The QIDP Who Retired Mid-Survey Cycle",
        setting: "A 40-bed ICF in central Ohio",
        story: "Patricia was the Qualified Intellectual Disabilities Professional for 8 years. She maintained all active treatment plans, tracked individual progress toward habilitation goals, and coordinated annual ISP meetings. When she retired, the incoming QIDP discovered that 60% of active treatment documentation was stored in Patricia's personal filing system. The next CMS survey cited the facility for 6 deficiencies related to incomplete active treatment records.",
        impact: "Estimated cost: $28,000 in corrective action plans, consultant fees to rebuild documentation, and staff overtime to recreate records.",
        lesson: "ICFs depend on institutional knowledge for CMS survey readiness. When that knowledge lives in one person, a single departure can trigger facility-wide deficiencies."
      },
      {
        icon: ShieldAlert,
        title: "The Night Shift Nurse Exodus",
        setting: "A 16-bed ICF with 24/7 nursing",
        story: "Three experienced night nurses left within 2 months. They were the only staff who knew the PRN protocols for 5 individuals with complex medical needs, the emergency evacuation procedures for non-ambulatory residents, and which physician to call for each individual. Agency nurses filled the gaps but made 4 medication errors in the first month because the protocols weren't documented in the MAR system.",
        impact: "Estimated cost: $15,000 in agency nursing costs, incident reporting, and corrective training.",
        lesson: "24/7 care environments have the highest knowledge concentration risk because shift-specific knowledge often never gets documented."
      }
    ],
    examples: [
      { category: "Rework", examples: ["Recreating active treatment plans from scratch after QIDP departure", "Rebuilding dietary restriction charts when kitchen supervisor left", "Reconstructing fire drill records for CMS survey preparation"] },
      { category: "Errors & Gaps", examples: ["Medication errors from undocumented PRN protocols", "Behavioral crisis mishandled because de-escalation techniques were tribal knowledge", "Dietary violations because individual texture modifications weren't formally recorded"] },
      { category: "Audit Penalties", examples: ["CMS citing incomplete habilitation plans", "State survey finding missing evacuation drill documentation", "Deficiencies for inadequate active treatment program records"] },
    ],
    ttsScript: "In Intermediate Care Facilities, knowledge loss is especially dangerous because CMS surveys can happen at any time. When your Q-I-D-P retires, your experienced nurses leave, or your dietary aide quits, they take critical knowledge about active treatment plans, medication protocols, and survey preparation with them. For a typical 40-bed ICF with 45% turnover, we estimate knowledge loss costs between fifty thousand and ninety thousand dollars annually, including survey deficiency costs.",
  },

  "group-home": {
    providerType: "group-home",
    keyRolesAtRisk: ["Lead DSP", "House Manager", "Program Manager", "Med-Certified DSP", "On-Call Staff"],
    criticalKnowledgeAreas: ["Individual behavioral triggers and protocols", "Med pass procedures and PRN documentation", "ISP goals and tracking methods", "Weekend and holiday coverage patterns", "MUI reporting procedures"],
    avgTurnoverRate: 50,
    typicalStaffCount: { low: 8, high: 20 },
    scenarios: [
      {
        icon: Users,
        title: "The Lead DSP Who Knew Everyone's Routine",
        setting: "A 6-person group home in suburban Ohio",
        story: "Maria had been the lead DSP for 5 years. She knew that James needed 10 minutes of transition time before activities, that Sarah's seizure rescue meds were in the blue bag (not the red one), and that the third-shift staff needed to check David's blood sugar at 2 AM even though it wasn't on the official schedule yet. When Maria quit, three individuals had behavioral incidents in the first week because new staff didn't know their routines.",
        impact: "Estimated cost: $8,000 in MUI investigations, behavioral consultant visits, and overtime coverage.",
        lesson: "Group homes run on relationship-based knowledge. When the person who knows every individual's needs leaves, the impact is immediate and personal."
      },
      {
        icon: Clock,
        title: "The House Manager Turnover Spiral",
        setting: "A provider operating 3 group homes",
        story: "Over 12 months, the agency lost house managers at all 3 homes. Each new manager spent 45 days learning the medication administration schedules, figuring out which vendors supplied what, and understanding each individual's ISP goals. During transitions, two homes failed their annual DODD review because documentation was incomplete and training records were outdated.",
        impact: "Estimated cost: $18,000 across all three homes in onboarding, failed reviews, and corrective action plans.",
        lesson: "When house manager knowledge isn't systematized, every turnover resets the clock on compliance readiness."
      }
    ],
    examples: [
      { category: "Rework", examples: ["New staff recreating individual routine schedules that existed only in the former lead's notebook", "Rebuilding weekly meal plans because dietary preferences weren't in the system", "Re-establishing relationships with day program transport drivers"] },
      { category: "Errors & Gaps", examples: ["Medication errors during shift changes because informal pass-down wasn't documented", "Behavioral incidents from not knowing individual triggers", "Missing Rights Restriction Committee documentation kept in personal files"] },
      { category: "Slower Onboarding", examples: ["New DSPs spending 3 weeks learning routines through trial and error", "House managers unable to find supply ordering procedures", "Staff not knowing which physician to call for each individual"] },
    ],
    ttsScript: "Group homes are where knowledge loss hits hardest on a personal level. Your lead D-S-P knows every individual's routine, triggers, and preferences. Your house manager knows the compliance calendar, the vendor contacts, and the documentation system. When they leave, you don't just lose an employee. You lose the operating manual for that home. For a typical group home provider with 50% turnover, knowledge loss costs thirty to sixty thousand dollars per year.",
  },

  "shared-living": {
    providerType: "shared-living",
    keyRolesAtRisk: ["Shared Living Provider", "Backup Provider", "Support Coordinator", "Program Manager"],
    criticalKnowledgeAreas: ["Individual's daily routine and preferences", "Medical appointment schedules", "Family communication protocols", "Behavioral support strategies", "Financial management procedures"],
    avgTurnoverRate: 30,
    typicalStaffCount: { low: 1, high: 5 },
    scenarios: [
      {
        icon: Heart,
        title: "The Shared Living Provider Who Moved Away",
        setting: "A shared living arrangement in rural Appalachian Ohio",
        story: "Betty had been the shared living provider for an individual with autism for 6 years. She knew his entire routine — from his specific breakfast preferences to his calming techniques during thunderstorms. When Betty relocated, the transition to a new provider took 4 months. The individual experienced significant behavioral regression, requiring additional behavioral support services costing $3,200 per month.",
        impact: "Estimated cost: $14,000 in behavioral support services, transition planning, and SSA coordination during the 4-month gap.",
        lesson: "In shared living, the provider IS the knowledge base. When they leave, virtually all operational knowledge leaves with them."
      }
    ],
    examples: [
      { category: "Rework", examples: ["New provider rebuilding daily routine from scratch", "Re-establishing medical provider relationships", "Recreating behavioral support documentation"] },
      { category: "Errors & Gaps", examples: ["Missed medication timing because schedules weren't documented beyond the provider's memory", "Individual refusing meals because dietary preferences were unknown to new provider"] },
      { category: "Slower Onboarding", examples: ["4-6 month adjustment period for individual to trust new provider", "New provider learning individual's nonverbal communication cues through trial and error"] },
    ],
    ttsScript: "Shared living is unique because one person holds all the knowledge. When a shared living provider leaves, you're not just replacing an employee. You're rebuilding an entire life support system. The individual loses their routine, their comfort, and their trust. Transition costs can easily reach ten to fifteen thousand dollars when you factor in behavioral regression, emergency coverage, and extended onboarding.",
  },

  "independent": {
    providerType: "independent",
    keyRolesAtRisk: ["Independent Provider (Self)", "Backup Provider"],
    criticalKnowledgeAreas: ["Individual service plans", "Billing and documentation procedures", "County board relationships", "Self-employment tax and compliance records"],
    avgTurnoverRate: 35,
    typicalStaffCount: { low: 1, high: 3 },
    scenarios: [
      {
        icon: FileWarning,
        title: "The Independent Provider Who Stopped Without Transition",
        setting: "An independent provider serving 4 individuals in a mid-sized Ohio county",
        story: "Tom decided to stop providing services after 3 years. He gave 2 weeks notice but didn't document any of his individuals' preferences, community integration contacts, or transportation arrangements. The county SSA scrambled to find replacement providers, but two individuals went without services for 3 weeks.",
        impact: "Estimated cost: $6,000 in emergency provider placement, SSA coordination time, and service gap documentation.",
        lesson: "Independent providers are often the sole holder of all service knowledge. Without transition documentation, the county board and individuals bear the cost."
      }
    ],
    examples: [
      { category: "Rework", examples: ["SSA rebuilding service plans from billing records", "New provider re-discovering community resources the individual was connected to"] },
      { category: "Errors & Gaps", examples: ["Service gaps during provider transitions", "Lost connection to community integration sites"] },
      { category: "Audit Penalties", examples: ["Incomplete documentation for services delivered during final billing period", "County board citations for inadequate transition planning"] },
    ],
    ttsScript: "For independent providers, you are the entire operation. Your knowledge about each individual's preferences, community connections, and service routines exists only in your head. When you stop providing services, that knowledge disappears completely. Proper transition documentation isn't just good practice, it's required by DODD, and the cost of not having it falls on the individuals you serve.",
  },

  "agency-nonmed": {
    providerType: "agency-nonmed",
    keyRolesAtRisk: ["Program Manager", "Job Coach", "DSP", "Billing Coordinator", "Compliance Officer"],
    criticalKnowledgeAreas: ["Supported employment job site protocols", "Employer relationship management", "Individual skill assessments", "Community integration resources", "Billing codes and authorization management"],
    avgTurnoverRate: 45,
    typicalStaffCount: { low: 10, high: 30 },
    scenarios: [
      {
        icon: Briefcase,
        title: "The Job Coach Who Built All the Employer Relationships",
        setting: "A supported employment agency serving 25 individuals",
        story: "Derek spent 4 years building relationships with 12 local employers who provided supported employment placements. He knew each employer's expectations, the accommodations each individual needed, and the job coaching schedule for every site. When Derek left for a higher-paying position, the agency lost 5 employer partnerships within 3 months because no one else had the relationships or knew the site-specific protocols.",
        impact: "Estimated cost: $25,000 in lost placements, reduced billable hours, and rebuilding employer relationships from scratch.",
        lesson: "In agency-based supported employment, relationship knowledge is your most valuable and most vulnerable asset."
      }
    ],
    examples: [
      { category: "Rework", examples: ["Rebuilding employer contact databases from personal cell phone records", "Recreating job site accommodation plans that existed only in the coach's notes", "Re-negotiating workplace schedules with employers"] },
      { category: "Errors & Gaps", examples: ["Individuals losing job placements because new staff didn't know employer expectations", "Billing errors from not knowing which authorization codes applied to which sites"] },
      { category: "Lost Revenue", examples: ["5-8 lost placements per departing job coach averaging $800/month each in billable services", "Reduced community integration billing during rebuilding period"] },
    ],
    ttsScript: "Agency providers face a unique knowledge loss challenge: your job coaches and program staff build relationships with employers and community partners that can't be easily transferred. When a job coach leaves, you don't just lose a staff member. You lose every employer relationship, every site-specific protocol, and every individual's progress history at that site. For a mid-sized agency, losing one experienced job coach can cost twenty-five thousand dollars or more in lost placements and revenue.",
  },

  "home-health": {
    providerType: "home-health",
    keyRolesAtRisk: ["RN Case Manager", "LPN", "Home Health Aide", "Billing Specialist", "Intake Coordinator"],
    criticalKnowledgeAreas: ["Plan of Care documentation", "MCO-specific billing requirements", "EVV system procedures", "Physician communication protocols", "Prior authorization processes"],
    avgTurnoverRate: 55,
    typicalStaffCount: { low: 15, high: 50 },
    scenarios: [
      {
        icon: Heart,
        title: "The RN Case Manager Who Was the Only One Who Knew the MCOs",
        setting: "A 30-staff home health agency in northeast Ohio",
        story: "Sandra managed relationships with 4 MCOs and knew each one's unique prior authorization requirements, preferred documentation formats, and claim submission quirks. Buckeye required POC updates every 60 days. Molina accepted faxed authorizations but not portal submissions for certain codes. CareSource needed the referring physician's NPI in a specific field. When Sandra left, the new case manager submitted 3 weeks of claims incorrectly, resulting in a 40% denial rate.",
        impact: "Estimated cost: $32,000 in denied claims, resubmission labor, delayed revenue, and emergency consultant fees to untangle MCO requirements.",
        lesson: "Home health billing knowledge is MCO-specific and constantly changing. When it lives in one person's head, a single departure can collapse your revenue cycle."
      },
      {
        icon: FileWarning,
        title: "The EVV Compliance Gap",
        setting: "A home care agency transitioning to a new EVV vendor",
        story: "The agency's EVV administrator left during a vendor transition. She was the only person who knew how to reconcile mismatched clock-in times, handle telephony fallback when GPS failed, and submit exception reports to the state. Without her, 2 months of EVV data had unresolved exceptions, triggering a Medicaid audit.",
        impact: "Estimated cost: $18,000 in audit preparation, EVV exception resolution, and potential recoupment risk.",
        lesson: "EVV compliance is technical and procedural. When the person who understands the system leaves, you're not just losing knowledge — you're risking your Medicaid certification."
      }
    ],
    examples: [
      { category: "Rework", examples: ["Rebuilding POC templates after case manager departure", "Recreating MCO contact lists and submission procedures", "Re-training all aides on EVV system after administrator left"] },
      { category: "Errors & Gaps", examples: ["Claim denials from incorrect taxonomy codes", "Missed prior authorization renewals", "EVV exceptions going unresolved for weeks"] },
      { category: "Audit Penalties", examples: ["Medicaid recoupment from unresolved EVV discrepancies", "MCO audit findings for incomplete Plan of Care documentation", "State survey citations for missing skilled nursing visit documentation"] },
    ],
    ttsScript: "Home health agencies have the highest turnover in H-C-B-S, often exceeding 55%. And the knowledge loss is devastating because every M-C-O has different billing rules, every patient has a unique Plan of Care, and E-V-V compliance requires technical expertise that's rarely documented. When your R-N case manager or billing specialist leaves, expect denial rates to spike, revenue to drop, and audit risk to increase. For a typical 30-staff home health agency, knowledge loss costs can reach forty to seventy thousand dollars per year.",
  },

  "youth-housing": {
    providerType: "youth-housing",
    keyRolesAtRisk: ["Clinical Director", "Therapist", "Youth Specialist", "Compliance Coordinator", "Family Engagement Specialist"],
    criticalKnowledgeAreas: ["Trauma-informed care protocols", "QRTP assessment procedures", "Family reunification plans", "Court and PCSA reporting requirements", "FFPSA compliance documentation"],
    avgTurnoverRate: 50,
    typicalStaffCount: { low: 15, high: 40 },
    scenarios: [
      {
        icon: School,
        title: "The Clinical Director Who Built the QRTP Program",
        setting: "A 20-bed QRTP facility",
        story: "Dr. Williams designed the facility's entire trauma-informed care framework, QRTP assessment protocols, and family engagement procedures over 3 years. When she accepted a position at a hospital, the replacement clinical director spent 6 months trying to understand the assessment scoring methodology, the individualized treatment plan templates, and the court reporting requirements. During the transition, 3 youth were stepped down prematurely because assessments were incorrectly scored.",
        impact: "Estimated cost: $40,000 in clinical consultant fees, incorrect placement decisions, and PCSA relationship damage.",
        lesson: "QRTPs have the most complex clinical knowledge requirements in HCBS. When that knowledge isn't systematized, the youth in your care pay the price."
      }
    ],
    examples: [
      { category: "Rework", examples: ["Rebuilding QRTP assessment protocols from scratch", "Recreating trauma-informed training curriculum", "Reconstructing family engagement tracking systems"] },
      { category: "Errors & Gaps", examples: ["Incorrect QRTP assessment scoring leading to inappropriate placements", "Missed court report deadlines", "Incomplete FFPSA compliance documentation during accreditation review"] },
      { category: "Audit Penalties", examples: ["PCSA sanctions for missed reporting deadlines", "Accreditation deficiencies from incomplete clinical documentation", "State licensing citations for inadequate treatment planning"] },
    ],
    ttsScript: "Youth housing and Q-R-T-P programs carry enormous clinical responsibility, and the knowledge loss risk is proportional. When your clinical director, lead therapist, or compliance coordinator leaves, they take trauma-informed care protocols, assessment methodologies, and court reporting procedures with them. For a 20-bed Q-R-T-P, we estimate knowledge loss costs between forty and seventy thousand dollars per transition at the clinical leadership level.",
  },

  "money-manager": {
    providerType: "money-manager",
    keyRolesAtRisk: ["Representative Payee", "Financial Coordinator", "Budget Counselor", "Compliance Manager"],
    criticalKnowledgeAreas: ["Individual budgets and spending patterns", "SSA reporting requirements", "ABLE account management", "Vendor payment schedules", "Beneficiary communication preferences"],
    avgTurnoverRate: 30,
    typicalStaffCount: { low: 2, high: 8 },
    scenarios: [
      {
        icon: Wallet,
        title: "The Representative Payee Who Managed 40 Beneficiaries",
        setting: "A money management service in Columbus",
        story: "Linda managed budgets for 40 beneficiaries as the sole Representative Payee. She knew which individuals needed bill payment reminders, which vendors required checks versus electronic payments, and which beneficiaries had ABLE accounts with specific contribution schedules. When Linda left, her replacement discovered that 12 beneficiaries had overdue utility payments, 3 had SSA reporting deadlines within 2 weeks, and the ABLE account contribution tracking existed only in Linda's personal spreadsheet.",
        impact: "Estimated cost: $10,000 in late fees, SSA penalties, emergency payments, and rebuilding the financial management system.",
        lesson: "Money management is deeply personal and procedural. Every beneficiary has unique financial needs, and when that knowledge is lost, vulnerable individuals suffer real financial consequences."
      }
    ],
    examples: [
      { category: "Rework", examples: ["Rebuilding beneficiary budget spreadsheets from bank statements", "Recreating vendor payment schedules from check registers", "Reconstructing ABLE account contribution histories"] },
      { category: "Errors & Gaps", examples: ["Missed utility payments causing service disconnections", "Incorrect SSA reporting leading to benefit adjustments", "Lost track of beneficiary spending limits"] },
      { category: "Audit Penalties", examples: ["SSA audit findings for incomplete Representative Payee accounting", "State licensing citations for inadequate financial recordkeeping"] },
    ],
    ttsScript: "Money managers hold a sacred trust: managing the finances of vulnerable individuals. When your representative payee or financial coordinator leaves, they take knowledge about 40, 50, or even 80 beneficiaries' unique financial situations with them. Missed payments, incorrect S-S-A reporting, and lost ABLE account records don't just cost your agency money. They directly harm the individuals you serve. For a typical money management service, knowledge loss costs ten to twenty thousand dollars per departure.",
  },

  "medical-transport": {
    providerType: "medical-transport",
    keyRolesAtRisk: ["Dispatcher", "Lead Driver", "Fleet Manager", "Billing Coordinator", "Compliance Officer"],
    criticalKnowledgeAreas: ["Route optimization knowledge", "Individual mobility needs", "Vehicle maintenance schedules", "Medicaid trip authorization processes", "Broker-specific billing requirements"],
    avgTurnoverRate: 55,
    typicalStaffCount: { low: 8, high: 25 },
    scenarios: [
      {
        icon: Car,
        title: "The Dispatcher Who Knew Every Route",
        setting: "A 12-vehicle NEMT provider in rural southeastern Ohio",
        story: "Carlos had been dispatching for 5 years and knew every back road, every individual's mobility equipment needs, and which drivers worked best with which passengers. He managed the relationship with the Medicaid transportation broker and knew their exact documentation requirements. When Carlos left, on-time performance dropped from 94% to 72% in the first month. The broker issued a corrective action notice, and 3 drivers quit because of the scheduling chaos.",
        impact: "Estimated cost: $20,000 in broker penalties, lost driver recruitment costs, and revenue loss from reduced trip authorizations.",
        lesson: "NEMT dispatching is part logistics, part relationship management. When your dispatcher leaves, your entire operation can destabilize within days."
      }
    ],
    examples: [
      { category: "Rework", examples: ["Rebuilding route maps and timing estimates from scratch", "Recreating individual mobility accommodation records", "Re-learning broker portal submission procedures"] },
      { category: "Errors & Gaps", examples: ["Wrong vehicle type sent for wheelchair-bound passengers", "Missed trip authorizations because renewal deadlines were tracked informally", "Driver-passenger mismatches causing service complaints"] },
      { category: "Lost Revenue", examples: ["Broker reducing trip allocations due to performance drops", "Denied trip claims from incorrect documentation", "Drivers quitting due to scheduling chaos, reducing capacity"] },
    ],
    ttsScript: "N-E-M-T providers have some of the highest turnover in H-C-B-S, and the impact is immediate and visible. When your dispatcher leaves, routes fall apart. When your fleet manager leaves, vehicles don't get maintained. When your billing coordinator leaves, trip claims get denied. For a 12-vehicle provider, losing one experienced dispatcher can cost twenty thousand dollars or more in the first month alone, between broker penalties, driver turnover, and lost trip revenue.",
  },

  "adult-day": {
    providerType: "adult-day",
    keyRolesAtRisk: ["Program Director", "Activity Coordinator", "Nurse", "Transportation Coordinator", "Dietary Aide"],
    criticalKnowledgeAreas: ["Individual activity preferences and capabilities", "Dietary restrictions and meal planning", "Transportation routes and schedules", "Family communication preferences", "Medicaid waiver documentation requirements"],
    avgTurnoverRate: 40,
    typicalStaffCount: { low: 10, high: 25 },
    scenarios: [
      {
        icon: Sun,
        title: "The Activity Coordinator Who Made the Program Special",
        setting: "An adult day program serving 30 individuals",
        story: "Angela designed every activity program for 4 years, matching activities to each individual's ISP goals, cognitive level, and personal interests. She knew that Robert loved music therapy on Tuesdays, that the afternoon group needed shorter sessions, and which community partners hosted field trips. When Angela left, participation rates dropped 40% because the replacement coordinator used generic programming that didn't match individual needs. Three families withdrew their family members within 2 months.",
        impact: "Estimated cost: $22,000 in lost daily attendance revenue, family re-engagement efforts, and program redesign.",
        lesson: "Adult day programs succeed or fail based on programming quality. When the person who knows every individual's preferences and goals leaves, attendance and family satisfaction plummet."
      }
    ],
    examples: [
      { category: "Rework", examples: ["Rebuilding activity calendars aligned to individual ISP goals", "Recreating dietary restriction charts for meal preparation", "Re-establishing community partner relationships for outings"] },
      { category: "Errors & Gaps", examples: ["Individuals served food they're allergic to because restrictions weren't documented", "Transportation route errors causing late arrivals and early pickups", "Activities that don't align with ISP goals, creating documentation gaps"] },
      { category: "Lost Revenue", examples: ["Families withdrawing individuals due to declining program quality", "Reduced daily attendance from unengaging programming", "Medicaid billing issues from activities not matching authorized service plans"] },
    ],
    ttsScript: "Adult day services depend on knowing each individual personally, their interests, their dietary needs, their cognitive abilities, and their I-S-P goals. When your program director or activity coordinator leaves, the program quality drops immediately. Families notice. Attendance drops. Revenue follows. For a 30-person adult day program, losing the person who designed your programming can cost twenty to thirty thousand dollars in lost attendance and family withdrawals.",
  },

  "vocational-hab": {
    providerType: "vocational-hab",
    keyRolesAtRisk: ["Lead Job Coach", "Vocational Program Manager", "Employer Relations Coordinator", "Benefits Counselor"],
    criticalKnowledgeAreas: ["Individual vocational assessments and job matching preferences", "Employer site requirements and accommodation protocols", "Benefits counseling and work incentive calculations", "Job task analysis documentation", "OOD and waiver service code billing"],
    avgTurnoverRate: 42,
    typicalStaffCount: { low: 4, high: 15 },
    scenarios: [
      {
        icon: Briefcase,
        title: "The Job Coach Who Knew Every Employer",
        setting: "A vocational hab program serving 18 participants across 12 community job sites",
        story: "Keisha had been the lead job coach for 5 years. She personally developed relationships with every employer partner, knew each participant's strengths and triggers, and had negotiated accommodations at each job site. When Keisha left for a school district position, 4 employer partners withdrew within 3 months because the replacement coach didn't understand their expectations. Six participants lost their placements and had to start the job matching process over.",
        impact: "Estimated cost: $18,000 in lost billing revenue, employer re-recruitment efforts, and participant regression in employment readiness skills.",
        lesson: "In vocational hab, your job coaches ARE your program. Their employer relationships and individual knowledge can't be replicated from documentation alone."
      }
    ],
    examples: [
      { category: "Rework", examples: ["Rebuilding employer partnership agreements from scratch", "Re-conducting vocational assessments for participants whose records were informal", "Re-learning work incentive calculations for each participant's benefit situation"] },
      { category: "Errors & Gaps", examples: ["Sending participants to job sites without understanding required accommodations", "Missing documentation of community-based hours causing billing denials", "Participants placed in jobs mismatched to their abilities or interests"] },
      { category: "Lost Revenue", examples: ["Employer partners withdrawing due to poor communication", "Billing denied for undocumented vocational habilitation services", "Referrals drying up due to declining employment placement rates"] },
    ],
    ttsScript: "Vocational habilitation providers live or die by their employer relationships and their knowledge of each participant. When your lead job coach leaves, employer partnerships can dissolve within months. For an 18-participant program, losing the person who built your employer network can cost eighteen thousand dollars or more in lost placements and billing revenue.",
  },
};

// Helper to get provider-specific data
export function getProviderKnowledgeLossData(providerType: ServiceProviderTypeId): ProviderKnowledgeLossData {
  return PROVIDER_KNOWLEDGE_LOSS_DATA[providerType];
}

// Get all provider types that have knowledge loss data
export function getAvailableProviderTypes(): ServiceProviderTypeId[] {
  return Object.keys(PROVIDER_KNOWLEDGE_LOSS_DATA) as ServiceProviderTypeId[];
}
