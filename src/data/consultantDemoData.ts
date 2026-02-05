/**
 * Consultant-specific demo data: scenarios, pitfalls, client portfolio,
 * cross-provider compliance, and TTS narration scripts.
 */

import type { ServiceProviderTypeId } from "@/constants/providerTypes";

// ── Demo Client Portfolio ──────────────────────────────────────────
export interface ConsultantClient {
  id: string;
  agencyName: string;
  providerType: ServiceProviderTypeId;
  contactName: string;
  contactEmail: string;
  contractStart: string;
  contractEnd: string;
  status: "active" | "onboarding" | "paused" | "completed";
  complianceScore: number;
  lastAuditDate: string;
  nextAuditDate: string;
  openIssues: number;
  revenue: number;
  notes: string;
}

export const demoClientPortfolio: ConsultantClient[] = [
  {
    id: "cc-1",
    agencyName: "Sunrise Community Homes LLC",
    providerType: "group-home",
    contactName: "Maria Garcia",
    contactEmail: "maria@sunrisehomes.example",
    contractStart: "2025-06-01",
    contractEnd: "2026-05-31",
    status: "active",
    complianceScore: 87,
    lastAuditDate: "2025-11-15",
    nextAuditDate: "2026-02-15",
    openIssues: 3,
    revenue: 4500,
    notes: "Preparing for DODD annual certification review. 3 staff certs expiring.",
  },
  {
    id: "cc-2",
    agencyName: "Central Ohio ICF Services",
    providerType: "icf",
    contactName: "Robert Taylor",
    contactEmail: "rtaylor@coicf.example",
    contractStart: "2025-03-01",
    contractEnd: "2026-02-28",
    status: "active",
    complianceScore: 94,
    lastAuditDate: "2025-10-20",
    nextAuditDate: "2026-04-20",
    openIssues: 1,
    revenue: 6000,
    notes: "High-performing facility. Helping with active treatment documentation.",
  },
  {
    id: "cc-3",
    agencyName: "Fresh Start Youth Services",
    providerType: "youth-housing",
    contactName: "Angela Williams",
    contactEmail: "awilliams@freshstart.example",
    contractStart: "2025-09-01",
    contractEnd: "2026-08-31",
    status: "onboarding",
    complianceScore: 62,
    lastAuditDate: "2025-08-10",
    nextAuditDate: "2026-02-10",
    openIssues: 8,
    revenue: 5000,
    notes: "New QRTP program. Building policies from scratch. ODJFS licensing in progress.",
  },
  {
    id: "cc-4",
    agencyName: "Buckeye Home Health",
    providerType: "home-health",
    contactName: "David Chen",
    contactEmail: "dchen@buckeyehh.example",
    contractStart: "2025-01-15",
    contractEnd: "2025-12-31",
    status: "completed",
    complianceScore: 91,
    lastAuditDate: "2025-09-05",
    nextAuditDate: "2026-03-05",
    openIssues: 0,
    revenue: 5500,
    notes: "Contract completed. Achieved 91% compliance. Renewal discussion pending.",
  },
  {
    id: "cc-5",
    agencyName: "Reliable NEMT Solutions",
    providerType: "medical-transport",
    contactName: "James Wilson",
    contactEmail: "jwilson@reliablenemt.example",
    contractStart: "2025-10-01",
    contractEnd: "2026-09-30",
    status: "active",
    complianceScore: 74,
    lastAuditDate: "2025-12-01",
    nextAuditDate: "2026-06-01",
    openIssues: 5,
    revenue: 3500,
    notes: "Fleet compliance issues. 2 vehicles need inspection. Driver cert tracking gaps.",
  },
  {
    id: "cc-6",
    agencyName: "Care Connection Agency",
    providerType: "agency-nonmed",
    contactName: "Lisa Brown",
    contactEmail: "lbrown@careconnection.example",
    contractStart: "2025-07-01",
    contractEnd: "2026-06-30",
    status: "active",
    complianceScore: 82,
    lastAuditDate: "2025-11-20",
    nextAuditDate: "2026-05-20",
    openIssues: 4,
    revenue: 4000,
    notes: "DSP retention challenges. Helping with compensation benchmarking.",
  },
  {
    id: "cc-7",
    agencyName: "Safe Haven Shared Living",
    providerType: "shared-living",
    contactName: "Patricia Adams",
    contactEmail: "padams@safehaven.example",
    contractStart: "2025-11-01",
    contractEnd: "2026-10-31",
    status: "onboarding",
    complianceScore: 55,
    lastAuditDate: "2025-10-15",
    nextAuditDate: "2026-04-15",
    openIssues: 11,
    revenue: 3000,
    notes: "New provider. Setting up host home documentation system and training protocol.",
  },
  {
    id: "cc-8",
    agencyName: "Bright Day Adult Services",
    providerType: "adult-day",
    contactName: "Susan Martinez",
    contactEmail: "smartinez@brightday.example",
    contractStart: "2025-08-01",
    contractEnd: "2026-07-31",
    status: "active",
    complianceScore: 88,
    lastAuditDate: "2025-12-10",
    nextAuditDate: "2026-06-10",
    openIssues: 2,
    revenue: 4200,
    notes: "Expanding capacity from 25 to 40 participants. Staffing ratio compliance.",
  },
];

// ── Consulting Scenarios ───────────────────────────────────────────
export interface ConsultingScenario {
  id: string;
  title: string;
  category: "compliance" | "financial" | "operations" | "growth";
  difficulty: "beginner" | "intermediate" | "advanced";
  description: string;
  situation: string;
  options: {
    label: string;
    description: string;
    isCorrect: boolean;
    explanation: string;
  }[];
  keyTakeaway: string;
}

export const consultingScenarios: ConsultingScenario[] = [
  {
    id: "cs-1",
    title: "The Midnight MUI Call",
    category: "compliance",
    difficulty: "intermediate",
    description: "A client calls you at 11 PM about a major unusual incident.",
    situation: "Your Group Home client calls: a staff member found an individual with unexplained bruising during evening care. The staff waited 4 hours before notifying the supervisor. The supervisor is now calling you for guidance. The 24-hour DODD reporting window is ticking.",
    options: [
      {
        label: "Walk them through immediate MUI reporting",
        description: "Guide the supervisor through the DODD reporting portal, ensure medical attention, and document the chain of events. Schedule a follow-up for the morning.",
        isCorrect: true,
        explanation: "Correct. The clock is ticking on the 24-hour requirement. Walk them through it now, ensure the individual's safety first, then address the delayed notification as a systemic issue in your follow-up.",
      },
      {
        label: "Tell them to handle it in the morning",
        description: "It's late. Have the supervisor document everything and you'll file together first thing tomorrow.",
        isCorrect: false,
        explanation: "Dangerous. The 24-hour clock started when staff discovered the bruising. Waiting until morning could push past the reporting deadline, creating a second compliance violation on top of the delayed internal notification.",
      },
      {
        label: "File the report yourself on their behalf",
        description: "Log into their DODD portal and file the MUI report directly to save time.",
        isCorrect: false,
        explanation: "Overstepping. As a consultant, you advise and guide—you don't file reports for the agency. This blurs accountability lines and could create issues if the facts are later disputed.",
      },
    ],
    keyTakeaway: "As a consultant, your role is to coach in real-time while maintaining clear boundaries. Guide, don't do.",
  },
  {
    id: "cs-2",
    title: "The Cash Flow Crisis",
    category: "financial",
    difficulty: "advanced",
    description: "A client's agency is 60 days from running out of cash.",
    situation: "Your Agency Provider client reveals they have $32,000 in the bank, $28,000/month in expenses, and $67,000 in accounts receivable stuck at an MCO. Their denial rate jumped to 12% last quarter. Payroll is in 2 weeks.",
    options: [
      {
        label: "Triage: AR recovery + denial root cause analysis",
        description: "Immediately review the denied claims for patterns, contact the MCO for AR status, and create a 90-day cash flow projection with scenarios.",
        isCorrect: true,
        explanation: "Correct. The $67K in AR is the lifeline. Identify why denials spiked (documentation gaps? authorization issues?), prioritize resubmissions, and create a realistic survival plan. This addresses both the symptom and the cause.",
      },
      {
        label: "Recommend they take out a line of credit",
        description: "A business line of credit will bridge the gap while you sort out the billing issues.",
        isCorrect: false,
        explanation: "Premature. Adding debt before understanding why revenue is stuck creates a worse problem. The root cause (12% denial rate) needs diagnosis first. A LOC might be part of the plan, but only after you know the real picture.",
      },
      {
        label: "Cut staff hours immediately",
        description: "Reduce payroll by cutting DSP hours to minimum coverage levels.",
        isCorrect: false,
        explanation: "Risky. Cutting below required staffing ratios creates compliance violations. Also, fewer service hours = less billable revenue, deepening the spiral. Address the revenue problem, not just expenses.",
      },
    ],
    keyTakeaway: "Always diagnose before prescribing. In cash flow crises, the AR and denial data tell you where the real problem lives.",
  },
  {
    id: "cs-3",
    title: "The Scope Creep Client",
    category: "operations",
    difficulty: "intermediate",
    description: "A client keeps asking for work outside your consulting agreement.",
    situation: "Your ICF client signed a 6-month compliance consulting contract. Three months in, they're calling you daily for HR advice, asking you to interview DSP candidates, mediating staff conflicts, and wanting you to attend their board meetings. Your other clients are getting less attention.",
    options: [
      {
        label: "Set boundaries with a scope review meeting",
        description: "Schedule a contract review meeting. Acknowledge their needs, clearly define what's in-scope vs. out-of-scope, and offer an amended contract for additional services at a fair rate.",
        isCorrect: true,
        explanation: "Correct. This protects your business while respecting the relationship. Many consultants burn out from scope creep. A professional boundary conversation, backed by a written scope amendment, is essential consulting practice.",
      },
      {
        label: "Just do the extra work to keep them happy",
        description: "They're a big client and the extra work isn't that bad. Saying no might cost you the contract.",
        isCorrect: false,
        explanation: "This is the path to burnout and resentment. It also devalues your expertise (free work signals low value) and hurts your other clients. Boundaries are a professional obligation, not a luxury.",
      },
      {
        label: "Refer them to another consultant for the HR work",
        description: "Tell them HR consulting isn't your specialty and recommend they hire an HR-specific consultant.",
        isCorrect: false,
        explanation: "Partially correct but incomplete. While referrals are fine, you're missing a revenue opportunity. Many of these services ARE within your capability—they just need to be scoped and priced appropriately.",
      },
    ],
    keyTakeaway: "Scope creep is the #1 profitability killer for consultants. Your contract is your boundary. Amend, don't absorb.",
  },
  {
    id: "cs-4",
    title: "Multi-Agency Audit Prep",
    category: "compliance",
    difficulty: "advanced",
    description: "Three of your clients have DODD reviews scheduled within the same 2-week window.",
    situation: "Your Group Home, Shared Living, and Adult Day clients all have DODD certification reviews in the same two-week period. Each needs mock audits, documentation reviews, and staff coaching. You physically can't be at all three agencies simultaneously.",
    options: [
      {
        label: "Prioritize by risk and delegate with checklists",
        description: "Assess each agency's readiness score, prioritize your on-site time for the highest-risk agency, and equip the others with detailed self-audit checklists and virtual coaching sessions.",
        isCorrect: true,
        explanation: "Correct. Triage by risk. The agency with the lowest compliance score gets your physical presence. The others get structured tools (checklists, video coaching) that empower them to self-prepare. This is scalable consulting.",
      },
      {
        label: "Ask two clients to reschedule their reviews",
        description: "Contact DODD and request schedule changes for two of the three agencies.",
        isCorrect: false,
        explanation: "DODD sets the schedule. Requesting changes looks bad for your clients and suggests they're not ready. This also damages your reputation as a consultant who keeps agencies prepared year-round, not just before reviews.",
      },
      {
        label: "Hire a subcontractor to cover the other two",
        description: "Bring in another consultant to handle the other two reviews on your behalf.",
        isCorrect: false,
        explanation: "Risky without proper vetting. A subcontractor who doesn't know your clients' history could give conflicting advice. If you do sub, it requires significant onboarding time you don't have in 2 weeks.",
      },
    ],
    keyTakeaway: "Scalable consulting means building systems (checklists, frameworks, training) that work when you can't be there in person.",
  },
  {
    id: "cs-5",
    title: "The New Provider Startup",
    category: "growth",
    difficulty: "beginner",
    description: "A prospective client wants to start a DD provider agency from scratch.",
    situation: "A retired nurse contacts you wanting to open a Group Home. She has $80,000 in savings, no DD experience, and wants to 'help people with disabilities.' She expects to be serving individuals within 3 months and asks if you can make that happen.",
    options: [
      {
        label: "Reality-check the timeline with a phased roadmap",
        description: "Walk her through the actual 12-18 month startup timeline, the $120K+ realistic budget, required certifications, and offer a phased consulting engagement that starts with education.",
        isCorrect: true,
        explanation: "Correct. Honesty upfront builds trust and prevents costly mistakes. A 3-month timeline for a Group Home is unrealistic (DODD certification alone takes 4-6 months). Setting proper expectations is the most valuable thing you can do.",
      },
      {
        label: "Take the engagement and start immediately",
        description: "She has the passion and some capital. Help her file paperwork and get started right away.",
        isCorrect: false,
        explanation: "Rushing a provider startup is dangerous for the individuals who'll be served. The nurse needs DD-specific training, policy development, site preparation, and financial planning before serving anyone. Speed here creates risk.",
      },
      {
        label: "Decline the engagement",
        description: "Tell her she doesn't have enough capital or experience and suggest she volunteer first.",
        isCorrect: false,
        explanation: "You're turning away a client who genuinely wants to serve. Her nursing background IS valuable. The right answer is education and realistic planning, not rejection. This is exactly the type of client who benefits most from good consulting.",
      },
    ],
    keyTakeaway: "The best consultants protect clients from their own enthusiasm. Honest timelines and realistic budgets build trust—and prevent disasters.",
  },
];

// ── Consulting Pitfalls ────────────────────────────────────────────
export interface ConsultingPitfall {
  id: string;
  title: string;
  category: "business" | "compliance" | "relationship" | "ethics";
  severity: "critical" | "high" | "medium";
  description: string;
  realWorldExample: string;
  howToAvoid: string;
  redFlags: string[];
}

export const consultingPitfalls: ConsultingPitfall[] = [
  {
    id: "cp-1",
    title: "Practicing Without E&O Insurance",
    category: "business",
    severity: "critical",
    description: "Operating without Errors & Omissions (professional liability) insurance exposes you to personal liability if your advice leads to a negative outcome for a client agency.",
    realWorldExample: "A consultant advised an ICF that their fire safety documentation was compliant. During a state inspection, deficiencies were found. The ICF faced fines and threatened to sue the consultant for the cost of remediation.",
    howToAvoid: "Carry $1M/$2M E&O insurance minimum. Include a limitation of liability clause in every contract. Never guarantee outcomes—guarantee effort and expertise.",
    redFlags: ["Client asks you to guarantee compliance outcomes", "Working on handshake agreements", "No written scope of services"],
  },
  {
    id: "cp-2",
    title: "Blurring the Consultant/Employee Line",
    category: "ethics",
    severity: "critical",
    description: "When you start making operational decisions for a client, signing documents on their behalf, or supervising their staff directly, you've crossed from consultant to de facto employee—with serious legal and tax implications.",
    realWorldExample: "A consultant was so embedded in a Group Home's operations that she had a key to the building, signed staff timesheets, and made hiring decisions. The DOL reclassified her as an employee, triggering back taxes and penalties for both parties.",
    howToAvoid: "Maintain clear boundaries: advise, don't execute. Never sign client documents. Always position recommendations as options for the client to implement. Use your own tools, set your own schedule.",
    redFlags: ["Client gives you building keys or system admin access", "You're supervising their staff directly", "You're attending every meeting as a 'team member'"],
  },
  {
    id: "cp-3",
    title: "The Single-Client Dependency",
    category: "business",
    severity: "high",
    description: "When one client represents more than 40% of your consulting revenue, you're one contract cancellation away from financial crisis. This also compromises your objectivity.",
    realWorldExample: "A consultant had 70% of her revenue from one ICF. When the ICF changed leadership, the new administrator brought in their own consultant. She lost 70% of her income overnight.",
    howToAvoid: "No single client should exceed 30% of revenue. Diversify across provider types. Build recurring revenue through retainer models. Maintain a pipeline of prospects at all times.",
    redFlags: ["You hesitate to give honest feedback for fear of losing the client", "You haven't marketed in 6+ months", "Your schedule revolves around one agency"],
  },
  {
    id: "cp-4",
    title: "Giving Legal or Clinical Advice",
    category: "ethics",
    severity: "high",
    description: "As a compliance consultant, you can guide operational best practices, but crossing into legal interpretation or clinical recommendations puts you and your client at risk.",
    realWorldExample: "A consultant told a client they 'didn't need to report' a certain incident to DODD. The incident was later classified as an MUI. The agency cited the consultant's advice in their defense—it didn't help.",
    howToAvoid: "Always prefix legal-adjacent guidance with 'based on my understanding of the rule, here's what I'd recommend—but verify with your legal counsel.' Maintain a referral network of attorneys and clinicians.",
    redFlags: ["Client asks 'do we legally have to...'", "You're interpreting OAC rules as definitive legal guidance", "Client references your advice in official responses"],
  },
  {
    id: "cp-5",
    title: "Underpricing Your Expertise",
    category: "business",
    severity: "medium",
    description: "Charging too little attracts price-sensitive clients who don't value your expertise, burns you out from overwork, and depresses the market for all DD consultants.",
    realWorldExample: "A new consultant charged $50/hour to 'build her book.' She quickly had 15 clients but was working 70-hour weeks, couldn't afford to hire help, and her quality suffered. Two clients left because of 'declining quality of advice.'",
    howToAvoid: "Research market rates ($125-$200/hr for DD consulting in Ohio). Price based on value delivered, not hours worked. Use retainer models ($2,500-$6,000/month) instead of hourly billing. Raise rates annually.",
    redFlags: ["You're working more than 50 hours/week consistently", "You can't take time off without losing income", "Clients push back on any rate increase"],
  },
  {
    id: "cp-6",
    title: "Failing to Document Your Own Work",
    category: "compliance",
    severity: "medium",
    description: "Consultants hold clients accountable for documentation but often fail to document their own recommendations, advice, and deliverables.",
    realWorldExample: "A consultant provided verbal compliance recommendations. Six months later, the agency failed an audit on those exact items. The agency claimed the consultant never addressed those areas. Without documentation, the consultant couldn't prove otherwise.",
    howToAvoid: "Send written summaries after every engagement (even phone calls). Maintain a client file with all deliverables. Use a CRM or project management system. Get client sign-off on recommendations.",
    redFlags: ["You give advice over the phone without follow-up emails", "You don't have a template for engagement summaries", "Client disputes what you recommended"],
  },
];

// ── Cross-Provider Compliance Snapshot ──────────────────────────────
export interface ProviderComplianceSnapshot {
  providerType: ServiceProviderTypeId;
  totalAgencies: number;
  avgComplianceScore: number;
  commonIssues: string[];
  upcomingDeadlines: number;
}

export const crossProviderCompliance: ProviderComplianceSnapshot[] = [
  { providerType: "group-home", totalAgencies: 3, avgComplianceScore: 84, commonIssues: ["Documentation gaps", "Staff cert expirations", "ISP update delays"], upcomingDeadlines: 5 },
  { providerType: "icf", totalAgencies: 1, avgComplianceScore: 94, commonIssues: ["Active treatment documentation"], upcomingDeadlines: 2 },
  { providerType: "youth-housing", totalAgencies: 1, avgComplianceScore: 62, commonIssues: ["Policy development", "ODJFS licensing", "Trauma-informed training"], upcomingDeadlines: 8 },
  { providerType: "home-health", totalAgencies: 2, avgComplianceScore: 89, commonIssues: ["Skilled nursing documentation", "Visit verification"], upcomingDeadlines: 3 },
  { providerType: "agency-nonmed", totalAgencies: 2, avgComplianceScore: 79, commonIssues: ["DSP retention", "Background check renewals", "Service documentation"], upcomingDeadlines: 6 },
  { providerType: "medical-transport", totalAgencies: 1, avgComplianceScore: 74, commonIssues: ["Vehicle inspections", "Driver certifications", "Trip documentation"], upcomingDeadlines: 5 },
  { providerType: "shared-living", totalAgencies: 1, avgComplianceScore: 55, commonIssues: ["Host home documentation", "Training compliance", "Fire safety"], upcomingDeadlines: 11 },
  { providerType: "adult-day", totalAgencies: 1, avgComplianceScore: 88, commonIssues: ["Staffing ratios", "Activity documentation", "Transportation records"], upcomingDeadlines: 2 },
];

// ── Consulting Tools / Templates ───────────────────────────────────
export interface ConsultingTool {
  id: string;
  name: string;
  category: "agreement" | "assessment" | "framework" | "template" | "worksheet";
  description: string;
  useCase: string;
  sections: string[];
  icon: string; // lucide icon name
}

export const consultingTools: ConsultingTool[] = [
  {
    id: "ct-1",
    name: "Consulting Services Agreement",
    category: "agreement",
    description: "Master consulting agreement template covering scope, fees, confidentiality, limitation of liability, and termination clauses specific to DD provider consulting.",
    useCase: "Use at the start of every new client engagement",
    sections: ["Scope of Services", "Fee Schedule & Payment Terms", "Confidentiality & HIPAA", "Limitation of Liability", "Term & Termination", "Independent Contractor Status", "Insurance Requirements"],
    icon: "FileText",
  },
  {
    id: "ct-2",
    name: "Agency Readiness Assessment",
    category: "assessment",
    description: "Comprehensive 50-point assessment tool to evaluate a provider agency's operational, compliance, and financial readiness. Generates a scored report with prioritized recommendations.",
    useCase: "Use during initial client onboarding to establish baseline and identify priorities",
    sections: ["Governance & Leadership (10 pts)", "Compliance & Regulatory (10 pts)", "Operations & Staffing (10 pts)", "Financial Health (10 pts)", "Quality & Outcomes (10 pts)"],
    icon: "ClipboardCheck",
  },
  {
    id: "ct-3",
    name: "GROW Coaching Framework",
    category: "framework",
    description: "Adapted GROW (Goal, Reality, Options, Will) framework for provider agency coaching sessions. Includes DD-specific prompts and action planning templates.",
    useCase: "Structure coaching conversations with agency owners and administrators",
    sections: ["Goal Setting (What do you want to achieve?)", "Reality Check (Where are you now?)", "Options Exploration (What could you do?)", "Will & Commitment (What WILL you do?)"],
    icon: "Target",
  },
  {
    id: "ct-4",
    name: "Mock Survey Checklist",
    category: "template",
    description: "Provider-type-specific mock survey checklists mirroring actual DODD certification review criteria. Available for all 10 provider types.",
    useCase: "Conduct pre-survey readiness reviews 60-90 days before scheduled DODD reviews",
    sections: ["Administrative Requirements", "Individual Rights & Dignity", "Health & Safety", "Service Delivery & Documentation", "Staffing & Training", "Physical Environment"],
    icon: "Search",
  },
  {
    id: "ct-5",
    name: "Client Engagement Summary",
    category: "template",
    description: "Post-visit/call documentation template capturing recommendations made, action items assigned, and follow-up timelines. Creates an audit trail of your consulting work.",
    useCase: "Complete after every client interaction (meeting, call, site visit)",
    sections: ["Date & Attendees", "Topics Discussed", "Findings & Observations", "Recommendations Made", "Action Items (Owner + Deadline)", "Next Meeting Date"],
    icon: "FileCheck",
  },
  {
    id: "ct-6",
    name: "Revenue & Capacity Analyzer",
    category: "worksheet",
    description: "Financial analysis worksheet to help provider clients optimize revenue per billable hour, identify capacity gaps, and project cash flow scenarios.",
    useCase: "Use during quarterly financial reviews with clients",
    sections: ["Current Revenue by Service Code", "Capacity Utilization %", "Denial Rate Analysis", "Cash Flow Projection (90-day)", "Revenue Optimization Recommendations"],
    icon: "TrendingUp",
  },
  {
    id: "ct-7",
    name: "Staff Development Plan",
    category: "template",
    description: "Individualized professional development planning template for DSPs and supervisors. Tracks competency gaps, training goals, and career progression.",
    useCase: "Help client agencies build retention-focused development programs",
    sections: ["Current Competencies Assessment", "Gap Analysis", "Training Goals (30/60/90 day)", "Mentorship Assignments", "Career Pathway Options", "Review Schedule"],
    icon: "GraduationCap",
  },
  {
    id: "ct-8",
    name: "Multi-Agency Comparison Report",
    category: "worksheet",
    description: "Cross-client benchmarking report comparing compliance scores, financial metrics, and operational KPIs across your portfolio. Anonymized data for each client.",
    useCase: "Quarterly portfolio review and identifying systemic trends across your client base",
    sections: ["Compliance Score Comparison", "Financial Health Benchmarks", "Staffing Metrics", "Common Deficiency Patterns", "Best Practices Identified", "Portfolio Recommendations"],
    icon: "BarChart3",
  },
];

// ── TTS Narration Scripts ──────────────────────────────────────────
export const consultantTTSScripts = {
  dashboardIntro: `Welcome to your Consultant Command Center. This is your cross-provider operations hub, designed specifically for DD consultants managing multiple provider agencies. 
  
From here, you can monitor compliance across all your clients, track your portfolio performance, access consulting tools and templates, and practice with real-world scenarios. 

Let me walk you through what you're seeing. At the top, you'll find your portfolio summary — total clients, average compliance scores, and revenue overview. Below that, the cross-provider compliance heat map shows you which provider types need the most attention right now.

The client portfolio table gives you a quick status on each agency you're supporting, with their compliance scores, open issues, and upcoming deadlines.

On the right side, you'll find your Consulting Toolkit — agreements, assessment frameworks, and templates that are essential for professional DD consulting practice.

And don't miss the Scenarios section. These are real-world situations you'll encounter as a DD consultant, from midnight MUI calls to scope creep challenges. Practice your decision-making here.`,

  scenariosIntro: `Let's practice with some real consulting scenarios. These are situations every DD consultant encounters — compliance emergencies, financial crises, boundary challenges, and growth opportunities.

Each scenario presents a realistic situation with three possible responses. Only one reflects best consulting practice. The others represent common mistakes that even experienced consultants make.

After you choose, you'll get a detailed explanation of why each option works or doesn't, plus a key takeaway you can apply immediately.`,

  pitfallsIntro: `Now let's talk about the pitfalls — the mistakes that can derail your consulting career. These aren't theoretical. Every one of these comes from real situations in the DD provider consulting space.

Pay special attention to the critical items: practicing without professional liability insurance and blurring the line between consultant and employee. These are career-ending mistakes.

For each pitfall, you'll see a real-world example, specific red flags to watch for, and concrete steps to protect yourself and your clients.`,

  toolsIntro: `Your Consulting Toolkit contains the essential documents and frameworks for professional DD consulting. These are inspired by proven coaching methodologies adapted specifically for the HCBS provider space.

Start with the Consulting Services Agreement for every new engagement. Use the Agency Readiness Assessment during onboarding to establish a baseline. The GROW Coaching Framework helps structure your advisory conversations.

And don't forget to document your own work — the Client Engagement Summary template creates the audit trail that protects both you and your clients.`,
};
