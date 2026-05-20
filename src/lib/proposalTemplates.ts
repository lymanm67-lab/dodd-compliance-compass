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
];
