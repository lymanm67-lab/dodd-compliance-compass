export interface ProposalTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  data: {
    projectTitle: string;
    engagementType: string;
    duration: string;
    executiveSummary: string;
    lineItems: Array<{
      id: string;
      service: string;
      description: string;
      price: number;
      type: "fixed" | "monthly" | "per-assessment";
    }>;
    includeToolkit: boolean;
    includeTraining: boolean;
    includeMonitoring: boolean;
    paymentTerms: string;
  };
}

export const PROPOSAL_TEMPLATES: ProposalTemplate[] = [
  {
    id: "trial-15day",
    name: "15-Day Trial Test Drive",
    description: "Free 15-day FocusOS™ trial — full platform access, no credit card required",
    icon: "🎟️",
    color: "from-sky-500 to-indigo-600",
    data: {
      projectTitle: "FocusOS™ 15-Day Free Trial Test Drive",
      engagementType: "trial",
      duration: "15-days",
      executiveSummary: "Take FocusOS™ for a full 15-day test drive at no cost and no credit card required. During the trial you'll get complete platform access — run a Mock Audit, import staff and clients, track Ohio OTS metrics and MUI incidents, and explore EVV, billing, HR, and compliance tools. At the end of 15 days, choose the tier that fits (Starter $447/qtr, Growth $627/qtr, Professional $1,047/qtr, Agency $1,468/qtr, or Enterprise $2,517/qtr) or walk away — no obligation.",
      lineItems: [
        { id: "t15-1", service: "15-Day Full Platform Access", description: "Unlimited access to every FocusOS™ module during the trial window", price: 0, type: "fixed" },
        { id: "t15-2", service: "Guided Onboarding Walkthrough", description: "Welcome narrative, role-based setup, and Mock Audit kickoff", price: 0, type: "fixed" },
        { id: "t15-3", service: "Compliance Quick-Start", description: "Import staff, clients, and active service plans with white-glove support", price: 0, type: "fixed" },
      ],
      includeToolkit: true,
      includeTraining: true,
      includeMonitoring: false,
      paymentTerms: "due-on-receipt",
    },
  },
  {
    id: "full-service",
    name: "Full-Service Engagement",
    description: "Comprehensive compliance consulting with ongoing monitoring and support",
    icon: "🏢",
    color: "from-cyan-500 to-blue-600",
    data: {
      projectTitle: "Full-Service HCBS Compliance Consulting",
      engagementType: "full-service",
      duration: "12-months",
      executiveSummary: "This engagement provides end-to-end compliance consulting including an initial readiness assessment, policy and procedure development, staff training, ongoing monitoring, and audit preparation. Our approach combines deep industry expertise with practical, actionable guidance tailored to your agency's specific needs and provider type.",
      lineItems: [
        { id: "fs-1", service: "Initial Compliance Readiness Assessment", description: "Comprehensive gap analysis scored by risk level across all DODD domains", price: 2500, type: "fixed" },
        { id: "fs-2", service: "Policy & Procedure Development", description: "Complete policy manual tailored to your agency's services and licensing requirements", price: 4000, type: "fixed" },
        { id: "fs-3", service: "Staff Training Bundle", description: "Orientation curriculum, supervisor training, and mock interview preparation", price: 2000, type: "fixed" },
        { id: "fs-4", service: "Monthly Compliance Monitoring", description: "Ongoing oversight, documentation review, metrics tracking, and staff support", price: 3500, type: "monthly" },
        { id: "fs-5", service: "Audit Preparation Package", description: "Full audit simulation, corrective action support, and review day coaching", price: 5000, type: "fixed" },
      ],
      includeToolkit: true,
      includeTraining: true,
      includeMonitoring: true,
      paymentTerms: "net-30",
    },
  },
  {
    id: "audit-prep",
    name: "Audit Prep Only",
    description: "Focused audit readiness assessment and preparation",
    icon: "🔍",
    color: "from-amber-500 to-orange-600",
    data: {
      projectTitle: "DODD Audit Preparation Package",
      engagementType: "audit-prep",
      duration: "3-months",
      executiveSummary: "This focused engagement prepares your agency for an upcoming DODD review or certification audit. We conduct a thorough mock audit, identify gaps, develop corrective action plans, and coach your team to present confidently. Includes documentation review and staff preparation.",
      lineItems: [
        { id: "ap-1", service: "Mock Audit & Gap Analysis", description: "Simulated DODD review covering all major compliance domains", price: 3500, type: "fixed" },
        { id: "ap-2", service: "Corrective Action Planning", description: "Detailed remediation plans with timelines for every finding", price: 2000, type: "fixed" },
        { id: "ap-3", service: "Documentation Review & Cleanup", description: "Systematic review of ISPs, incident reports, and billing documentation", price: 2500, type: "fixed" },
        { id: "ap-4", service: "Staff Coaching & Prep Sessions", description: "Two half-day training sessions for leadership and direct care staff", price: 1500, type: "fixed" },
      ],
      includeToolkit: true,
      includeTraining: false,
      includeMonitoring: false,
      paymentTerms: "50-50",
    },
  },
  {
    id: "monthly-retainer",
    name: "Monthly Retainer",
    description: "Ongoing advisory and compliance support on retainer",
    icon: "📅",
    color: "from-green-500 to-emerald-600",
    data: {
      projectTitle: "Ongoing Compliance Advisory Retainer",
      engagementType: "retainer",
      duration: "ongoing",
      executiveSummary: "Retain our compliance expertise on an ongoing basis. This arrangement provides your agency with a dedicated compliance advisor who conducts monthly check-ins, reviews documentation, answers regulatory questions, and provides proactive guidance on emerging DODD requirements.",
      lineItems: [
        { id: "mr-1", service: "Monthly Advisory Retainer", description: "Dedicated compliance advisor with monthly check-ins and unlimited email support", price: 2500, type: "monthly" },
        { id: "mr-2", service: "Quarterly Compliance Scorecard", description: "Executive summary of compliance metrics, trends, and recommendations", price: 1500, type: "per-assessment" },
      ],
      includeToolkit: true,
      includeTraining: false,
      includeMonitoring: true,
      paymentTerms: "net-30",
    },
  },
  {
    id: "emergency-response",
    name: "Emergency Response",
    description: "Urgent compliance support for citations or incidents",
    icon: "🚨",
    color: "from-red-500 to-rose-600",
    data: {
      projectTitle: "Emergency Compliance Response",
      engagementType: "emergency",
      duration: "3-months",
      executiveSummary: "Immediate, intensive compliance support in response to citations, sanctions, or critical incidents. We deploy within 48 hours to assess the situation, develop a Plan of Correction, and provide hands-on support through resolution. This engagement is designed for agencies facing urgent regulatory challenges.",
      lineItems: [
        { id: "er-1", service: "Emergency Response Deployment", description: "On-site assessment within 48 hours of engagement, including root cause analysis", price: 7500, type: "fixed" },
        { id: "er-2", service: "Plan of Correction Development", description: "Professional POC aligned with DODD requirements using the DRIVEN Framework™", price: 3000, type: "fixed" },
        { id: "er-3", service: "Intensive Monitoring (30 days)", description: "Daily check-ins, documentation oversight, and staff coaching during remediation", price: 5000, type: "fixed" },
        { id: "er-4", service: "Follow-Up Review", description: "30-day post-resolution review to ensure sustained compliance", price: 2000, type: "fixed" },
      ],
      includeToolkit: true,
      includeTraining: true,
      includeMonitoring: true,
      paymentTerms: "due-on-receipt",
    },
  },
  {
    id: "startup-launch",
    name: "New Agency Launch",
    description: "Complete startup support for new HCBS agencies",
    icon: "🚀",
    color: "from-purple-500 to-violet-600",
    data: {
      projectTitle: "New HCBS Agency Launch Package",
      engagementType: "full-service",
      duration: "6-months",
      executiveSummary: "Everything a new provider needs to launch successfully. From initial licensing and certification guidance to policy development, staff hiring frameworks, and first-year compliance roadmapping. We walk alongside you through every phase of your agency's journey from concept to operational readiness.",
      lineItems: [
        { id: "sl-1", service: "Licensing & Certification Guidance", description: "Step-by-step support through DODD/ODH application processes", price: 3000, type: "fixed" },
        { id: "sl-2", service: "Policy & Procedure Manual", description: "Complete, customized policy manual meeting all regulatory requirements", price: 4000, type: "fixed" },
        { id: "sl-3", service: "HR Framework & Hiring Support", description: "Job descriptions, interview guides, onboarding checklists, and compliance training", price: 2500, type: "fixed" },
        { id: "sl-4", service: "Monthly Launch Coaching", description: "Bi-weekly coaching calls plus unlimited email support for first 6 months", price: 2000, type: "monthly" },
        { id: "sl-5", service: "First-Year Compliance Roadmap", description: "Customized milestone tracker with quarterly goals and regulatory deadlines", price: 1500, type: "fixed" },
      ],
      includeToolkit: true,
      includeTraining: true,
      includeMonitoring: false,
      paymentTerms: "50-50",
    },
  },
  {
    id: "poc-rescue",
    name: "Plan of Correction Rescue",
    description: "Single-citation POC writing — fast, targeted, DODD-aligned",
    icon: "🛟",
    color: "from-orange-500 to-red-500",
    data: {
      projectTitle: "Single-Citation Plan of Correction Rescue",
      engagementType: "poc-rescue",
      duration: "2-weeks",
      executiveSummary: "Targeted, fast-turn engagement to draft and submit a defensible Plan of Correction for a single DODD citation. We interview staff, perform root cause analysis, write the POC using the DRIVEN Framework™, and prepare evidence of correction for submission. Ideal when you've received one citation and need a clean, accepted POC without a full emergency engagement.",
      lineItems: [
        { id: "pr-1", service: "Citation Review & Root Cause Analysis", description: "Review the citation, interview involved staff, and identify systemic vs. isolated cause", price: 750, type: "fixed" },
        { id: "pr-2", service: "POC Drafting (DRIVEN Framework™)", description: "Professionally written Plan of Correction aligned with DODD acceptance criteria", price: 1250, type: "fixed" },
        { id: "pr-3", service: "Evidence-of-Correction Package", description: "Supporting documentation, training records, and proof points bundled for submission", price: 500, type: "fixed" },
        { id: "pr-4", service: "Submission Review & 1 Revision Cycle", description: "Final QA before submission plus one revision if DODD requests changes", price: 500, type: "fixed" },
      ],
      includeToolkit: true,
      includeTraining: false,
      includeMonitoring: false,
      paymentTerms: "due-on-receipt",
    },
  },
  {
    id: "policy-refresh",
    name: "Policy & Procedure Refresh",
    description: "Annual policy review and update — lighter than a full manual build",
    icon: "📘",
    color: "from-teal-500 to-cyan-600",
    data: {
      projectTitle: "Annual Policy & Procedure Refresh",
      engagementType: "policy-refresh",
      duration: "1-month",
      executiveSummary: "Annual review and refresh of your existing policy and procedure manual. We audit your current policies against the latest DODD/OAC requirements, flag outdated language, update affected sections, and deliver a clean revision with a redline summary your leadership team can sign off on. Designed for agencies with an existing manual who need to stay current — not a full rebuild.",
      lineItems: [
        { id: "pp-1", service: "Policy Gap Audit", description: "Compare current manual against latest OAC, DODD, and waiver requirements", price: 1000, type: "fixed" },
        { id: "pp-2", service: "Targeted Policy Updates", description: "Rewrite or update affected sections (typically 8–15 policies per cycle)", price: 1500, type: "fixed" },
        { id: "pp-3", service: "Redline Summary & Sign-Off Packet", description: "Clean redline, change log, and board-ready approval packet", price: 500, type: "fixed" },
        { id: "pp-4", service: "Staff Roll-Out Memo & Acknowledgment Form", description: "Branded staff communication and acknowledgment tracker", price: 250, type: "fixed" },
      ],
      includeToolkit: true,
      includeTraining: false,
      includeMonitoring: false,
      paymentTerms: "50-50",
    },
  },
  {
    id: "service-line-expansion",
    name: "Provider Type Conversion",
    description: "Add a new service line (e.g. HPC → adding Vocational Hab)",
    icon: "🔀",
    color: "from-indigo-500 to-purple-600",
    data: {
      projectTitle: "Service Line Expansion / Provider Type Conversion",
      engagementType: "service-expansion",
      duration: "3-months",
      executiveSummary: "Guided expansion engagement to add a new DODD service line to your existing certification (e.g. adding Vocational Habilitation to an HPC agency, or layering Adult Day Support onto a Shared Living provider). We map the new certification requirements, build or adapt the policies, train staff on the new service definition, and prep your first billing cycle so revenue starts on day one.",
      lineItems: [
        { id: "se-1", service: "Service Line Feasibility & Requirements Map", description: "Certification path, staffing model, and revenue projection for the new service line", price: 1500, type: "fixed" },
        { id: "se-2", service: "DODD Application & Provider Agreement Support", description: "Application prep, document assembly, and county board coordination", price: 2000, type: "fixed" },
        { id: "se-3", service: "Service-Specific Policies & Forms", description: "Service definition language, ISP addenda, and required documentation templates", price: 1750, type: "fixed" },
        { id: "se-4", service: "Staff Training for New Service Line", description: "Orientation, billing rules, and documentation training for the added service", price: 1250, type: "fixed" },
        { id: "se-5", service: "First Billing Cycle Setup & QA", description: "HCPCS configuration, sample claims review, and first-month billing oversight", price: 1500, type: "fixed" },
      ],
      includeToolkit: true,
      includeTraining: true,
      includeMonitoring: false,
      paymentTerms: "50-50",
    },
  },
  {
    id: "coaching-addon",
    name: "Coaching Add-On",
    description: "Productized monthly coaching tiers ($780–$1,950/mo) from the pricing page",
    icon: "🎓",
    color: "from-fuchsia-500 to-pink-600",
    data: {
      projectTitle: "FocusOS™ Coaching Add-On Program",
      engagementType: "coaching",
      duration: "6-months",
      executiveSummary: "Productized monthly coaching that layers on top of your FocusOS™ subscription. Three tiers — Essentials, Growth, and Executive — give owners and QA leads direct access to compliance coaches via group sessions, 1:1 calls, and async review of POCs, ISPs, and audits. Cancel anytime after the initial 90-day commitment.",
      lineItems: [
        { id: "ca-1", service: "Essentials Coaching (Group)", description: "2× monthly group coaching, async POC/ISP review, private community access", price: 780, type: "monthly" },
        { id: "ca-2", service: "Growth Coaching (Group + 1:1)", description: "Everything in Essentials plus 2× monthly 1:1 calls and quarterly mock audit", price: 1350, type: "monthly" },
        { id: "ca-3", service: "Executive Coaching (Hands-On)", description: "Weekly 1:1 calls, on-demand Slack/Loom support, and direct POC/audit response", price: 1950, type: "monthly" },
        { id: "ca-4", service: "Onboarding & Coach Match", description: "One-time intake call and coach pairing to align on goals and cadence", price: 0, type: "fixed" },
      ],
      includeToolkit: true,
      includeTraining: true,
      includeMonitoring: true,
      paymentTerms: "monthly-subscription",
    },
  },
  {
    id: "staff-training-bootcamp",
    name: "Staff Training Bootcamp",
    description: "DSP orientation + supervisor onboarding curriculum in a single sprint",
    icon: "🎯",
    color: "from-yellow-500 to-amber-600",
    data: {
      projectTitle: "DSP & Supervisor Training Bootcamp",
      engagementType: "training",
      duration: "6-weeks",
      executiveSummary: "Stand up a complete training program for new DSPs and frontline supervisors in six weeks. We deliver a branded orientation curriculum, competency checklists, MUI/UI awareness modules, person-centered planning practice, and a supervisor coaching track. Includes train-the-trainer materials so your QA lead can run future cohorts internally without us.",
      lineItems: [
        { id: "tb-1", service: "DSP Orientation Curriculum (40 hrs)", description: "Branded slide deck, facilitator guide, competency checklist, and quiz bank", price: 2500, type: "fixed" },
        { id: "tb-2", service: "Supervisor Onboarding Track", description: "Coaching playbook, observation forms, and 90-day ramp plan for new supervisors", price: 1500, type: "fixed" },
        { id: "tb-3", service: "MUI/UI Awareness & Reporting Module", description: "Scenario-based training on incident recognition, reporting timelines, and documentation", price: 1000, type: "fixed" },
        { id: "tb-4", service: "Live Train-the-Trainer Session", description: "Half-day virtual session preparing your QA lead to deliver the curriculum internally", price: 1250, type: "fixed" },
        { id: "tb-5", service: "Training Tracker & Sign-Off Templates", description: "Editable acknowledgment forms and an annual recertification calendar", price: 500, type: "fixed" },
      ],
      includeToolkit: true,
      includeTraining: true,
      includeMonitoring: false,
      paymentTerms: "50-50",
    },
  },
  {
    id: "mui-incident-sprint",
    name: "MUI/UI Investigation Sprint",
    description: "Rapid single-incident investigation, reporting, and family communication support",
    icon: "🚧",
    color: "from-rose-500 to-pink-600",
    data: {
      projectTitle: "Single-Incident MUI/UI Investigation Sprint",
      engagementType: "incident-response",
      duration: "1-week",
      executiveSummary: "Targeted response when a Major Unusual Incident (MUI) or Unusual Incident (UI) hits and you need experienced eyes immediately. We lead the internal investigation, draft the incident report and supporting timeline, prep your team for any county board or DODD follow-up, and coach you through family/guardian communication. Designed to wrap inside one week so reporting deadlines never slip.",
      lineItems: [
        { id: "mi-1", service: "Incident Intake & Timeline Reconstruction", description: "Same-day intake call, witness interviews, and a clean chronological timeline", price: 750, type: "fixed" },
        { id: "mi-2", service: "Root Cause & Contributing Factors Analysis", description: "Structured 5-Why analysis with systemic vs. isolated determination", price: 600, type: "fixed" },
        { id: "mi-3", service: "MUI/UI Report Drafting", description: "DODD-formatted incident report and supporting evidence packet, ready for submission", price: 1100, type: "fixed" },
        { id: "mi-4", service: "Family & Guardian Communication Script", description: "Branded talking points and follow-up letter template aligned with your privacy obligations", price: 400, type: "fixed" },
        { id: "mi-5", service: "Post-Incident Coaching Call", description: "60-minute leadership debrief covering prevention plan and staff messaging", price: 350, type: "fixed" },
      ],
      includeToolkit: true,
      includeTraining: false,
      includeMonitoring: false,
      paymentTerms: "due-on-receipt",
    },
  },
];

