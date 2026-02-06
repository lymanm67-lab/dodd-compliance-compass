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
    title: "The Whistleblower Dilemma",
    category: "compliance",
    difficulty: "advanced",
    description: "A staff member at your client's agency privately discloses abuse they witnessed.",
    situation: "During a routine site visit, a DSP pulls you aside and tells you they witnessed another staff member roughly handling an individual last week. They're afraid to report it because the alleged abuser is the supervisor's nephew. They ask you to 'handle it quietly.'",
    options: [
      {
        label: "Coach the DSP on their mandatory reporting obligation",
        description: "Explain that as a mandated reporter, the DSP is legally required to report. Walk them through the process, offer to be available for support, and follow up with the agency's administrator about reporting culture.",
        isCorrect: true,
        explanation: "Correct. Every DSP is a mandated reporter. Your role is to ensure the agency's reporting culture supports this—not to report on their behalf or suppress the concern. Coach, support, and verify the system works.",
      },
      {
        label: "Report it to DODD yourself immediately",
        description: "File the MUI report directly since you now have knowledge of a potential incident.",
        isCorrect: false,
        explanation: "As a consultant, you aren't typically a mandated reporter for that agency. Filing directly bypasses the agency's internal process and could create legal complications about your role. Empower the staff to report correctly.",
      },
      {
        label: "Tell the DSP you'll mention it to the administrator",
        description: "Promise to bring it up with management during your next meeting.",
        isCorrect: false,
        explanation: "This delays a time-sensitive safety concern and puts the individual at continued risk. It also positions you as a middleman in a reporting chain where you don't belong. The DSP needs to report NOW.",
      },
    ],
    keyTakeaway: "Consultants create systems and cultures where reporting happens correctly—they don't become the reporting system themselves.",
  },
  {
    id: "cs-2",
    title: "The Competing Consultant",
    category: "growth",
    difficulty: "intermediate",
    description: "You discover a competitor is underbidding your services by 50%.",
    situation: "Two of your prospective clients chose a competitor who charges $65/hour versus your $150/hour. Now a current client mentions they received a 'very affordable' proposal from the same competitor and asks if you'd consider matching the price.",
    options: [
      {
        label: "Reframe the conversation around value and risk",
        description: "Acknowledge the price difference, then walk the client through the tangible outcomes you've delivered—compliance scores improved, citations avoided, revenue recovered. Quantify the ROI of your work versus the risk of cut-rate consulting.",
        isCorrect: true,
        explanation: "Correct. Competing on price is a losing strategy in consulting. Your job is to demonstrate that your $150/hr saves or earns them far more than the $85/hr difference. Show receipts—literally.",
      },
      {
        label: "Lower your rate to stay competitive",
        description: "Offer a discounted rate to retain the client and prevent losing more business to the competitor.",
        isCorrect: false,
        explanation: "This validates the competitor's pricing and erodes your positioning. Once you lower rates for one client, word spreads. You'll end up working more for less and resenting the engagement.",
      },
      {
        label: "Warn the client about cheap consultants",
        description: "Tell them that low-cost consultants are risky and often lack expertise or insurance coverage.",
        isCorrect: false,
        explanation: "Badmouthing competitors makes you look insecure. Focus on your own value, not their deficiencies. Let your track record speak. If the competitor truly underperforms, the client will learn—and may come back.",
      },
    ],
    keyTakeaway: "Never compete on price. Compete on outcomes. Quantify the value you deliver so the price becomes irrelevant.",
  },
  {
    id: "cs-3",
    title: "The Cultural Disconnect",
    category: "operations",
    difficulty: "intermediate",
    description: "Your recommendations keep getting ignored by a client's frontline staff.",
    situation: "You've provided detailed compliance recommendations to a Group Home client three times. Each visit, you find the same issues. Staff say 'that's not how we do it here.' The administrator agrees with your recommendations but nothing changes on the floor.",
    options: [
      {
        label: "Shift from top-down recommendations to frontline engagement",
        description: "Spend a day shadowing staff, understand their workflow constraints, then co-design solutions WITH them that address compliance while fitting their reality. Get staff buy-in before formalizing changes.",
        isCorrect: true,
        explanation: "Correct. Compliance recommendations that ignore workflow reality get ignored. The best consultants don't just tell—they observe, listen, and co-create. Staff who help design the solution actually follow it.",
      },
      {
        label: "Escalate to the administrator with an ultimatum",
        description: "Tell the administrator that if staff don't implement your recommendations, you'll document their non-compliance formally.",
        isCorrect: false,
        explanation: "Ultimatums damage trust and don't solve the root cause. The problem isn't defiance—it's a gap between your recommendations and operational reality. Threatening documentation makes you adversarial, not helpful.",
      },
      {
        label: "Create more detailed written procedures",
        description: "Provide step-by-step SOPs with checklists that leave no room for interpretation.",
        isCorrect: false,
        explanation: "More paper doesn't fix a culture problem. Staff already know WHAT to do—the issue is that your solutions don't fit HOW they work. Adding more documents to ignore just increases the pile.",
      },
    ],
    keyTakeaway: "Compliance that works on paper but fails on the floor isn't compliance. Co-design solutions with the people who have to execute them.",
  },
  {
    id: "cs-4",
    title: "The Ethical Gray Zone",
    category: "compliance",
    difficulty: "advanced",
    description: "A client asks you to help them 'present' documentation more favorably for an upcoming review.",
    situation: "Your Adult Day client has a review in 3 weeks. Their activity documentation is sparse for the last quarter. The administrator asks you to help 'reconstruct' the activity logs from memory and staff recollections—essentially backfilling records.",
    options: [
      {
        label: "Refuse and pivot to damage-control strategy",
        description: "Explain that reconstructed documentation is falsification. Instead, help them prepare a honest narrative for the reviewer: acknowledge the gap, show the corrective actions already taken, and demonstrate the improved system going forward.",
        isCorrect: true,
        explanation: "Correct. Falsifying records is a federal offense in Medicaid-funded programs. The honest approach—owning the gap with a corrective plan—is far less damaging than being caught with fabricated records. Reviewers respect transparency.",
      },
      {
        label: "Help them reconstruct from memory with a disclaimer",
        description: "Assist with the reconstruction but note on each document that it was 'reconstructed from staff recollection' with the date.",
        isCorrect: false,
        explanation: "Even with a disclaimer, reconstructed records after the fact are unreliable and ethically problematic. This puts both the agency AND you at risk. A disclaimer doesn't legitimize fabrication.",
      },
      {
        label: "Withdraw from the engagement",
        description: "Tell the client that this request crosses an ethical line and you need to end the relationship.",
        isCorrect: false,
        explanation: "Walking away is premature. The client needs guidance, not abandonment. They may not realize this is falsification—many small agencies genuinely don't know the line. Educate first, then set the boundary.",
      },
    ],
    keyTakeaway: "Your integrity is your most valuable asset. Never help a client falsify records—help them own gaps honestly and build better systems.",
  },
  {
    id: "cs-5",
    title: "The Rapid Expansion Request",
    category: "growth",
    difficulty: "beginner",
    description: "A successful client wants to double their capacity in 6 months.",
    situation: "Your Home Health client is at 95% capacity with excellent compliance scores. They want to add 30 new clients and hire 15 DSPs within 6 months. They're excited and have the referrals waiting. They want you to help them 'move fast.'",
    options: [
      {
        label: "Create a phased growth plan with compliance checkpoints",
        description: "Map out a 12-month expansion in 3 phases: hire and train in cohorts, add clients in waves, and build in compliance audits at each stage. Show them that controlled growth protects the quality that earned their reputation.",
        isCorrect: true,
        explanation: "Correct. Rapid scaling is the #1 compliance killer for successful agencies. The referrals will wait if the service quality is there. Phased growth with checkpoints ensures each wave is stable before the next begins.",
      },
      {
        label: "Help them hire and onboard as fast as possible",
        description: "They have the demand and the revenue. Help them post positions, streamline onboarding, and start accepting referrals immediately.",
        isCorrect: false,
        explanation: "Speed hiring in HCBS means cutting corners on background checks, training, and supervision. One undertrained DSP can create an MUI that costs more than the expansion revenue. Quality over speed, always.",
      },
      {
        label: "Advise them not to expand at all",
        description: "They're at 95%—any growth will stretch them too thin. Better to stay where they are.",
        isCorrect: false,
        explanation: "Discouraging growth when the fundamentals are strong is overly conservative. The client SHOULD grow—but strategically. Your job is to help them scale safely, not to hold them back from their potential.",
      },
    ],
    keyTakeaway: "Growth is good. Uncontrolled growth is dangerous. Help clients scale in phases with compliance guardrails at every stage.",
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
    title: "Ignoring Conflict of Interest Disclosures",
    category: "ethics",
    severity: "critical",
    description: "Consulting for competing agencies in the same service area without disclosing the relationship creates legal exposure and destroys trust when discovered.",
    realWorldExample: "A consultant worked with two Group Homes in the same county competing for the same referrals. When one discovered the dual relationship, they terminated the contract and filed a complaint with the state licensing board.",
    howToAvoid: "Maintain a conflict matrix. Disclose all client relationships upfront. Include non-compete/disclosure clauses in your agreements. If a conflict arises mid-engagement, address it immediately with both parties.",
    redFlags: ["Two clients in the same county and provider type", "You're sharing 'best practices' from one client to benefit another", "Clients don't know you work with their competitors"],
  },
  {
    id: "cp-2",
    title: "Over-Promising Certification Outcomes",
    category: "compliance",
    severity: "critical",
    description: "Guaranteeing an agency will pass their DODD certification review sets unrealistic expectations and exposes you to liability when factors outside your control affect the outcome.",
    realWorldExample: "A consultant guaranteed a new agency would receive certification within 90 days. The state reviewer found issues with the building's fire suppression system—something outside the consultant's scope. The agency demanded a refund and left a damaging public review.",
    howToAvoid: "Never guarantee outcomes. Promise thorough preparation and expert guidance. Your contract should include a 'factors beyond consultant's control' clause. Set expectations for typical timelines with caveats.",
    redFlags: ["Client asks 'do you guarantee we'll pass?'", "You use words like 'guaranteed' in proposals", "Client measures your success solely by pass/fail outcomes"],
  },
  {
    id: "cp-3",
    title: "Neglecting Your Own Professional Development",
    category: "business",
    severity: "high",
    description: "DD regulations evolve constantly. Consultants who stop learning become liabilities—giving outdated advice that creates the very compliance problems they're hired to prevent.",
    realWorldExample: "A veteran consultant missed a major OAC rule change about ISP timelines. Three of her clients received citations for the same issue she'd assured them was compliant. Her credibility took years to rebuild.",
    howToAvoid: "Dedicate 5-10% of your time to professional development. Subscribe to DODD bulletins, attend state conferences, join national HCBS associations, and build a peer network of other consultants for knowledge sharing.",
    redFlags: ["You haven't attended a training in over 6 months", "You're referencing regulations from memory without verifying current versions", "Clients are informing YOU about regulatory changes"],
  },
  {
    id: "cp-4",
    title: "Working Without a Defined Exit Strategy",
    category: "relationship",
    severity: "high",
    description: "Engagements without clear end dates or success criteria become indefinite dependencies. The client never learns to operate independently, and you can't scale your practice.",
    realWorldExample: "A consultant worked with an agency for 4 years on a 'month-to-month' basis. The agency became completely dependent on her for routine decisions. When she tried to transition out, the agency panicked and compliance scores dropped 25 points in one quarter.",
    howToAvoid: "Define success criteria and an exit timeline in every contract. Build the client's internal capacity from day one. Create a 'sustainability plan' that transfers knowledge to an internal compliance champion.",
    redFlags: ["Client calls you for every minor decision", "No one at the agency could maintain compliance without you", "The engagement has no measurable milestones"],
  },
  {
    id: "cp-5",
    title: "Mixing Personal and Professional Boundaries",
    category: "relationship",
    severity: "medium",
    description: "Becoming close friends with agency owners blurs professional objectivity. It becomes harder to deliver tough feedback when you're emotionally invested in the relationship.",
    realWorldExample: "A consultant and an agency owner became close friends, attending family events together. When a serious compliance gap was discovered, the consultant softened her report to avoid 'hurting the friendship.' The gap worsened and eventually led to a state citation.",
    howToAvoid: "Be warm but professional. Socialize appropriately but maintain boundaries. Your ability to give honest, difficult feedback is your core value. If the relationship makes that hard, you're not doing your job.",
    redFlags: ["You hesitate to share bad news with a client", "Your social calendar overlaps heavily with client relationships", "You give certain clients preferential treatment or pricing"],
  },
  {
    id: "cp-6",
    title: "Skipping the Business Side of Consulting",
    category: "business",
    severity: "medium",
    description: "Many DD professionals become consultants because they know compliance—but neglect the business fundamentals: marketing, contracts, invoicing, taxes, and liability protection.",
    realWorldExample: "An experienced compliance officer launched a consulting practice but didn't set up a proper LLC, track expenses, or make quarterly tax payments. After a successful first year, she owed $18,000 in back taxes and penalties—wiping out most of her profit.",
    howToAvoid: "Treat consulting as a business from day one: LLC formation, business bank account, accounting software, quarterly estimated taxes, professional liability insurance, and a marketing plan. Budget 15-20% of gross revenue for taxes and overhead.",
    redFlags: ["You invoice from your personal bank account", "You haven't filed quarterly estimated taxes", "Your marketing strategy is 'word of mouth only'"],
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
    name: "Client Onboarding Packet",
    category: "template",
    description: "Complete onboarding bundle for new consulting clients: welcome letter, intake questionnaire, document request list, and engagement timeline template.",
    useCase: "Send within 24 hours of signing a new consulting agreement",
    sections: ["Welcome & Introduction Letter", "Agency Intake Questionnaire", "Document Request Checklist", "Engagement Timeline Template", "Communication Preferences Form"],
    icon: "FileText",
  },
  {
    id: "ct-2",
    name: "Compliance Gap Analysis Matrix",
    category: "assessment",
    description: "Cross-reference tool mapping OAC requirements against an agency's current practices. Generates a scored gap analysis with RAG (Red/Amber/Green) ratings per domain.",
    useCase: "Use during the first 30 days of engagement to establish a prioritized compliance roadmap",
    sections: ["Administrative Compliance", "Individual Rights & Documentation", "Health & Safety Standards", "Staff Qualifications & Training", "Service Delivery & Outcomes"],
    icon: "ClipboardCheck",
  },
  {
    id: "ct-3",
    name: "Stakeholder Communication Plan",
    category: "framework",
    description: "Framework for managing communication across the agency's stakeholders: board members, families, staff, and regulatory bodies during compliance improvement initiatives.",
    useCase: "Implement when leading change management or corrective action processes",
    sections: ["Stakeholder Mapping & Influence Grid", "Message Templates by Audience", "Escalation Protocols", "Progress Reporting Cadence", "Crisis Communication Playbook"],
    icon: "Target",
  },
  {
    id: "ct-4",
    name: "Incident Trend Tracker",
    category: "worksheet",
    description: "Quarterly incident analysis tool that categorizes MUIs, near-misses, and behavioral events by type, location, time, and staff involvement to identify systemic patterns.",
    useCase: "Review with agency leadership during quarterly compliance meetings",
    sections: ["Incident Classification Matrix", "Trend Visualization (by month/quarter)", "Root Cause Pattern Analysis", "Staff Involvement Correlation", "Recommendations & Action Items"],
    icon: "Search",
  },
  {
    id: "ct-5",
    name: "Provider Transition Playbook",
    category: "framework",
    description: "Step-by-step guide for managing provider transitions: ownership changes, administrator turnover, program expansions, or service model pivots while maintaining compliance.",
    useCase: "Deploy when a client undergoes leadership or operational transitions",
    sections: ["Pre-Transition Risk Assessment", "Knowledge Transfer Protocol", "Regulatory Notification Requirements", "Staff Communication Plan", "90-Day Stabilization Checklist"],
    icon: "FileCheck",
  },
  {
    id: "ct-6",
    name: "Annual Compliance Calendar Generator",
    category: "template",
    description: "Customizable 12-month compliance calendar pre-loaded with recurring deadlines: staff cert renewals, fire drills, ISP reviews, training requirements, and state filing dates.",
    useCase: "Build and deliver during initial engagement for each client agency",
    sections: ["Monthly Compliance Deadlines", "Staff Certification Tracker", "Required Drills & Safety Checks", "ISP/Care Plan Review Schedule", "State Reporting & Filing Dates"],
    icon: "TrendingUp",
  },
  {
    id: "ct-7",
    name: "Peer Review & Self-Audit Guide",
    category: "worksheet",
    description: "Self-assessment toolkit designed for agency staff to conduct internal compliance checks between consultant visits. Builds internal capacity and reduces dependency.",
    useCase: "Train client teams to run monthly self-audits independently",
    sections: ["Self-Audit Checklist (by domain)", "Documentation Sampling Method", "Scoring Rubric", "Findings & Corrective Action Log", "Readiness Confidence Rating"],
    icon: "GraduationCap",
  },
  {
    id: "ct-8",
    name: "Consulting ROI Report Template",
    category: "template",
    description: "Client-facing report template that quantifies the impact of your consulting: citations avoided, scores improved, revenue recovered, and operational efficiencies gained.",
    useCase: "Present at contract renewal discussions to demonstrate tangible value",
    sections: ["Engagement Summary & Timeline", "Compliance Score Trajectory", "Citations Avoided (estimated)", "Revenue Impact Analysis", "Recommendations for Next Phase"],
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
