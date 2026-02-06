/**
 * Consultant Toolkit: 7-category professional toolkit for HCBS consultants.
 * Each category contains tools with descriptions and profit insights.
 */

export interface ToolkitItem {
  id: string;
  name: string;
  description: string;
  details: string[];
}

export interface ToolkitCategory {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  color: string;       // tailwind text color
  bgColor: string;     // tailwind bg color for icon container
  borderColor: string;  // tailwind border color
  gradientFrom: string;
  profitInsight: string;
  tools: ToolkitItem[];
}

export const consultantToolkitCategories: ToolkitCategory[] = [
  {
    id: "diagnostics",
    title: "Core Diagnostic & Assessment Tools",
    subtitle: "Diagnose problems fast and establish authority early",
    icon: "Search",
    color: "text-cyan-500",
    bgColor: "bg-cyan-500/10",
    borderColor: "border-cyan-500/30",
    gradientFrom: "from-cyan-500/10",
    profitInsight: "This becomes your paid entry offer or diagnostic. Never give this away. It positions you as a specialist, not a generalist.",
    tools: [
      {
        id: "d-1",
        name: "Initial Compliance Readiness Assessment",
        description: "Gap analysis aligned to state HCBS waivers and administrative rules, scored by risk level.",
        details: ["High / Medium / Low risk scoring", "Aligned to OAC administrative rules", "State-specific HCBS waiver crosswalk"],
      },
      {
        id: "d-2",
        name: "Operational Health Snapshot",
        description: "Quick-read diagnostic covering the four pillars of agency operations.",
        details: ["Staffing stability", "Documentation flow", "Incident management responsiveness", "Training compliance"],
      },
      {
        id: "d-3",
        name: "Audit Simulation Checklist",
        description: "Pre-review preparation tool based on what reviewers actually look for.",
        details: ["What reviewers will ask for", "Where agencies usually fail", "What must be fixed before onsite review"],
      },
    ],
  },
  {
    id: "compliance-forms",
    title: "Compliance & Documentation Forms",
    subtitle: "Protect the agency and reduce reviewer friction",
    icon: "FileCheck",
    color: "text-purple-500",
    bgColor: "bg-purple-500/10",
    borderColor: "border-purple-500/30",
    gradientFrom: "from-purple-500/10",
    profitInsight: "These forms are reusable intellectual property. Build once, license many times. This is how you move from hourly consulting to scalable offers.",
    tools: [
      {
        id: "cf-1",
        name: "Policies & Procedures Master Index",
        description: "Comprehensive index crosswalked to administrative rules for instant audit reference.",
        details: ["Crosswalked to administrative rules", "Version control tracking", "Review/approval dates"],
      },
      {
        id: "cf-2",
        name: "Staff Personnel File Checklist",
        description: "Complete personnel file verification tool covering hire-to-retire documentation.",
        details: ["Hiring documentation", "Background checks", "Training records", "Credential verification"],
      },
      {
        id: "cf-3",
        name: "Incident Reporting & Follow-Up Forms",
        description: "End-to-end incident management from initial response through corrective action.",
        details: ["Immediate response forms", "Investigation notes template", "Corrective action documentation"],
      },
      {
        id: "cf-4",
        name: "Plan of Correction Templates",
        description: "Structured POC development with accountability tracking.",
        details: ["Root cause analysis", "Action steps with timelines", "Responsible parties assignment", "Monitoring schedule"],
      },
      {
        id: "cf-5",
        name: "Internal Monitoring Logs",
        description: "Monthly or quarterly internal review tools with evidence tracking.",
        details: ["Monthly/quarterly review templates", "Evidence tracking worksheets", "Trend analysis tools"],
      },
    ],
  },
  {
    id: "systems",
    title: "Systems & Process Tools",
    subtitle: "This is where you separate yourself from rule readers",
    icon: "Settings",
    color: "text-emerald-500",
    bgColor: "bg-emerald-500/10",
    borderColor: "border-emerald-500/30",
    gradientFrom: "from-emerald-500/10",
    profitInsight: "Agencies do not just want to pass reviews. They want predictability. Systems create long-term retainers.",
    tools: [
      {
        id: "s-1",
        name: "Compliance Calendar",
        description: "Master calendar with all recurring compliance deadlines pre-loaded.",
        details: ["Renewal dates", "Training deadlines", "Audit prep windows"],
      },
      {
        id: "s-2",
        name: "Document Control System",
        description: "Version management framework ensuring the right documents are always current.",
        details: ["Version tracking", "Review dates", "Approval authority chain"],
      },
      {
        id: "s-3",
        name: "Corrective Action Tracker",
        description: "Centralized tracker for all corrective actions with ownership and monitoring.",
        details: ["What was fixed", "Who owns it", "How it is monitored"],
      },
      {
        id: "s-4",
        name: "Staff Accountability Matrix",
        description: "Clear responsibility mapping so nothing falls through the cracks.",
        details: ["Who is responsible for what", "Escalation protocols", "What happens if it is missed"],
      },
    ],
  },
  {
    id: "training",
    title: "Training & Capacity-Building Assets",
    subtitle: "Protect yourself from becoming the bottleneck",
    icon: "GraduationCap",
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30",
    gradientFrom: "from-amber-500/10",
    profitInsight: "Training allows you to serve more agencies without more hours. It also reduces repeat fires.",
    tools: [
      {
        id: "t-1",
        name: "New Staff Compliance Orientation",
        description: "Day-one compliance training covering rules, rights, and responsibilities.",
        details: ["Regulatory overview", "Documentation expectations", "Incident reporting basics"],
      },
      {
        id: "t-2",
        name: "Leadership Compliance Playbook",
        description: "Executive-level guide for owners and administrators on compliance leadership.",
        details: ["Leadership responsibilities", "Culture-building strategies", "Risk management overview"],
      },
      {
        id: "t-3",
        name: "Supervisor Documentation Training",
        description: "Targeted training for supervisors on documentation standards and review.",
        details: ["Documentation quality standards", "Common errors and fixes", "Review and sign-off protocols"],
      },
      {
        id: "t-4",
        name: "Mock Interview Guides",
        description: "Prepare staff for reviewer questions with practice scenarios.",
        details: ["How staff should answer reviewer questions", "Common interview topics", "Confidence-building exercises"],
      },
      {
        id: "t-5",
        name: "On-Demand Training Modules",
        description: "Bite-sized, rule-based training designed for busy frontline staff.",
        details: ["Short and practical format", "Rule-based content", "Assessment and verification"],
      },
    ],
  },
  {
    id: "business-protection",
    title: "Business & Consulting Protection Tools",
    subtitle: "Protect yourself legally and financially",
    icon: "Shield",
    color: "text-red-500",
    bgColor: "bg-red-500/10",
    borderColor: "border-red-500/30",
    gradientFrom: "from-red-500/10",
    profitInsight: "This keeps you from being blamed for things you do not control and keeps your work clean and defensible.",
    tools: [
      {
        id: "bp-1",
        name: "Service Agreement with Scope Clarity",
        description: "Crystal-clear contract defining exactly what you do and do not do.",
        details: ["What you do", "What you do not do", "Deliverables and timelines"],
      },
      {
        id: "bp-2",
        name: "Engagement Phases Template",
        description: "Structured engagement framework from assessment through ongoing monitoring.",
        details: ["Assessment phase", "Remediation phase", "Monitoring phase"],
      },
      {
        id: "bp-3",
        name: "Change Order Template",
        description: "Formal scope change documentation to manage scope creep professionally.",
        details: ["Scope change description", "Cost implications", "Client approval workflow"],
      },
      {
        id: "bp-4",
        name: "Results Disclaimer Language",
        description: "Legal language clarifying your role in supporting compliance outcomes.",
        details: ["You support compliance, you do not guarantee licensure", "Factors beyond consultant control", "Limitation of liability"],
      },
      {
        id: "bp-5",
        name: "Professional Liability Coverage Guide",
        description: "Guidance on E&O insurance and liability protection for consultants.",
        details: ["Coverage requirements", "Policy recommendations", "Claims prevention strategies"],
      },
    ],
  },
  {
    id: "reporting",
    title: "Reporting & Executive-Level Deliverables",
    subtitle: "Help owners feel calm and confident",
    icon: "BarChart3",
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/30",
    gradientFrom: "from-blue-500/10",
    profitInsight: "Owners will pay more for clarity than for checklists. These reports justify premium pricing.",
    tools: [
      {
        id: "r-1",
        name: "Executive Compliance Summary",
        description: "High-level report translating compliance status into language owners understand.",
        details: ["What is working", "What is at risk", "What is next"],
      },
      {
        id: "r-2",
        name: "Board or Owner Readiness Brief",
        description: "Board-level briefing document for governance and oversight meetings.",
        details: ["Compliance posture overview", "Key risk indicators", "Strategic recommendations"],
      },
      {
        id: "r-3",
        name: "Quarterly Compliance Scorecard",
        description: "Recurring scorecard showing compliance trajectory over time.",
        details: ["Domain-level scoring", "Trend analysis", "Comparative benchmarks"],
      },
      {
        id: "r-4",
        name: "Audit After-Action Review",
        description: "Post-audit analysis documenting findings, lessons learned, and improvement plans.",
        details: ["Audit findings summary", "Root cause analysis", "Improvement action plan"],
      },
    ],
  },
  {
    id: "revenue",
    title: "Revenue-Driving Offer Stack",
    subtitle: "Where profitability becomes intentional",
    icon: "DollarSign",
    color: "text-emerald-400",
    bgColor: "bg-emerald-400/10",
    borderColor: "border-emerald-400/30",
    gradientFrom: "from-emerald-400/10",
    profitInsight: "Avoid hourly pricing whenever possible. Hourly caps your income and drains your energy.",
    tools: [
      {
        id: "rev-1",
        name: "Paid Readiness Assessment",
        description: "Fixed-fee diagnostic that establishes your authority and earns from day one.",
        details: ["Entry-level paid engagement", "Demonstrates expertise immediately", "Natural upsell to full engagement"],
      },
      {
        id: "rev-2",
        name: "Fixed-Fee Audit Prep Package",
        description: "Bundled audit preparation at a flat rate—predictable for both you and the client.",
        details: ["Defined scope and deliverables", "No hourly tracking", "Clear value proposition"],
      },
      {
        id: "rev-3",
        name: "Monthly Compliance Monitoring Retainer",
        description: "Recurring revenue through ongoing compliance oversight and support.",
        details: ["Predictable monthly income", "Regular client touchpoints", "Long-term relationship building"],
      },
      {
        id: "rev-4",
        name: "Policy & Documentation Licensing",
        description: "License your templates and frameworks to multiple agencies for passive income.",
        details: ["Build once, license many times", "Scalable revenue stream", "Intellectual property monetization"],
      },
      {
        id: "rev-5",
        name: "Training Bundles or Academy Access",
        description: "Package your expertise into sellable training products.",
        details: ["On-demand access model", "Serves multiple agencies simultaneously", "Reduces your direct time investment"],
      },
      {
        id: "rev-6",
        name: "Emergency Review Support",
        description: "Premium-rate rapid response for agencies facing urgent reviews or citations.",
        details: ["Premium pricing justified by urgency", "High-value, short-duration engagement", "Positions you as the go-to expert"],
      },
    ],
  },
];
