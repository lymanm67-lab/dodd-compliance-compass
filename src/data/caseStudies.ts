export interface CaseStudy {
  id: string;
  name: string;
  role: string;
  agency: string;
  agencySize: string;
  location: string;
  industry: string;
  quote: string;
  fullStory: string;
  challenge: string;
  solution: string;
  timeline: {
    phase: string;
    duration: string;
    description: string;
  }[];
  beforeMetrics: {
    label: string;
    value: string;
    description: string;
  }[];
  afterMetrics: {
    label: string;
    value: string;
    description: string;
    improvement: string;
  }[];
  keyResults: string[];
  toolsUsed: string[];
  testimonialHighlight: string;
}

export const caseStudies: CaseStudy[] = [
  {
    id: "maria-johnson",
    name: "Maria Johnson",
    role: "Agency Owner",
    agency: "Sunrise Care Services",
    agencySize: "25 staff members",
    location: "Columbus, Ohio",
    industry: "Residential Services",
    quote: "Before using this app, I dreaded every survey. Now I walk in confident because I know exactly where we stand.",
    fullStory: "Sunrise Care Services was struggling with compliance documentation that was scattered across multiple systems. Maria spent countless hours before each survey scrambling to gather paperwork and hoping nothing was missed. After implementing our compliance tools, she transformed her agency's approach to audit readiness.",
    challenge: "Maria's team was using a combination of spreadsheets, paper files, and memory to track compliance requirements. Training records were often outdated, certification renewals were missed, and the stress of upcoming surveys was affecting staff morale. The agency had received 3 citations in their previous annual survey.",
    solution: "Maria started with the Compliance Snapshot to identify gaps, then implemented the Certification Tracker and Staff Onboarding Workflow. The traffic light dashboard gave her instant visibility into compliance status across all domains.",
    timeline: [
      {
        phase: "Discovery",
        duration: "Week 1",
        description: "Completed Compliance Snapshot assessment to identify priority areas"
      },
      {
        phase: "Setup",
        duration: "Week 2-3",
        description: "Migrated staff data and certifications into the platform"
      },
      {
        phase: "Training",
        duration: "Week 4",
        description: "Trained team leads on using dashboards and alerts"
      },
      {
        phase: "Optimization",
        duration: "Month 2-3",
        description: "Fine-tuned workflows and integrated with existing processes"
      },
      {
        phase: "Survey Ready",
        duration: "Month 4",
        description: "Passed annual survey with zero citations"
      }
    ],
    beforeMetrics: [
      { label: "Citations per Survey", value: "3", description: "Average citations received during annual surveys" },
      { label: "Hours Preparing for Survey", value: "40+", description: "Hours spent gathering documentation before surveys" },
      { label: "Missed Certification Renewals", value: "8", description: "Staff certifications that lapsed due to tracking issues" },
      { label: "Compliance Confidence", value: "Low", description: "Team anxiety levels before surveys were extremely high" }
    ],
    afterMetrics: [
      { label: "Citations", value: "0", description: "Zero citations on annual survey", improvement: "100% reduction" },
      { label: "Survey Prep Time", value: "4 hours", description: "Quick review before survey day", improvement: "90% time saved" },
      { label: "Missed Renewals", value: "0", description: "All certifications tracked with automated alerts", improvement: "100% compliance" },
      { label: "Confidence Level", value: "High", description: "Team walks into surveys with confidence", improvement: "Transformed culture" }
    ],
    keyResults: [
      "Zero citations on annual survey - first time in agency history",
      "90% reduction in survey preparation time",
      "100% certification compliance with automated tracking",
      "Improved staff morale and reduced compliance-related stress"
    ],
    toolsUsed: ["Compliance Snapshot", "Certification Tracker", "Staff Onboarding Workflow", "Traffic Light Dashboard"],
    testimonialHighlight: "The traffic light system makes it so easy to see what needs attention. I finally feel in control of our compliance."
  },
  {
    id: "david-chen",
    name: "David Chen",
    role: "Director of Operations",
    agency: "Community Living Partners",
    agencySize: "75 staff members",
    location: "Cleveland, Ohio",
    industry: "Community Integration Services",
    quote: "The Staff Onboarding Workflow alone has saved us countless hours. We used to lose track of training requirements, but now nothing falls through the cracks.",
    fullStory: "Community Living Partners was experiencing rapid growth, adding 3-5 new staff members every month. David's team was overwhelmed trying to track onboarding requirements, training completions, and certification deadlines for a growing workforce. The manual processes that worked for a smaller team were breaking down.",
    challenge: "With rapid staff growth, the HR team couldn't keep up with onboarding paperwork. New hires were sometimes deployed before completing required training, creating compliance risks. Staff files were incomplete, and there was no systematic way to track what each employee still needed to complete.",
    solution: "David implemented the Staff Onboarding Workflow to create a standardized checklist for all new hires. The Certification Tracker ensured no training deadline was missed, and the Compliance Calendar helped schedule renewals in advance.",
    timeline: [
      {
        phase: "Assessment",
        duration: "Week 1",
        description: "Audited current onboarding process and identified gaps"
      },
      {
        phase: "Template Creation",
        duration: "Week 2",
        description: "Built customized onboarding checklists for different roles"
      },
      {
        phase: "Staff Migration",
        duration: "Week 3-4",
        description: "Entered all 75 staff members and their certifications"
      },
      {
        phase: "Process Integration",
        duration: "Month 2",
        description: "Integrated with HR workflow for seamless new hire tracking"
      },
      {
        phase: "Full Adoption",
        duration: "Month 3",
        description: "All departments using the system with measurable time savings"
      }
    ],
    beforeMetrics: [
      { label: "Weekly Admin Hours", value: "15+", description: "Hours spent on compliance paperwork per week" },
      { label: "Incomplete Staff Files", value: "23%", description: "Percentage of staff with missing documentation" },
      { label: "Onboarding Tracking", value: "Manual", description: "Spreadsheets and paper checklists" },
      { label: "Training Compliance", value: "78%", description: "Staff with all required trainings current" }
    ],
    afterMetrics: [
      { label: "Weekly Admin Hours", value: "5", description: "Streamlined processes save 10+ hours weekly", improvement: "10+ hours saved" },
      { label: "Complete Files", value: "100%", description: "All staff files complete and audit-ready", improvement: "23% → 0% gaps" },
      { label: "Onboarding Tracking", value: "Automated", description: "Digital workflows with automatic reminders", improvement: "Fully automated" },
      { label: "Training Compliance", value: "100%", description: "All staff current on required trainings", improvement: "22% improvement" }
    ],
    keyResults: [
      "10+ hours saved weekly on compliance administration",
      "100% complete staff files - up from 77%",
      "Zero staff deployed without completed training requirements",
      "Reduced new hire onboarding time by 40%"
    ],
    toolsUsed: ["Staff Onboarding Workflow", "Certification Tracker", "Compliance Calendar", "Document Vault"],
    testimonialHighlight: "Now nothing falls through the cracks. Every new hire has a clear path to compliance, and our team can focus on what matters - serving our clients."
  },
  {
    id: "patricia-williams",
    name: "Patricia Williams",
    role: "HR Lead & QIDP",
    agency: "Helping Hands Agency",
    agencySize: "12 staff members",
    location: "Dayton, Ohio",
    industry: "Adult Day Services",
    quote: "As a small agency without a compliance officer, I was overwhelmed. This tool gives me the structure I needed to stay organized and audit-ready year-round.",
    fullStory: "Patricia wears multiple hats at Helping Hands Agency - handling HR, serving as QIDP, and managing compliance single-handedly. Without dedicated compliance staff, she struggled to keep up with changing regulations while also handling day-to-day operations. The constant worry about missing something important was affecting her work-life balance.",
    challenge: "As a small agency, there was no budget for a dedicated compliance officer. Patricia was responsible for compliance in addition to her other duties. She had no systematic way to track requirements and often worked evenings and weekends trying to stay ahead of deadlines. The fear of citations during surveys was constant.",
    solution: "Patricia started with the free Compliance Snapshot to understand her gaps, then upgraded to Pro Tools for the Certification Tracker and Compliance Calendar. The automated reminders and organized checklists gave her peace of mind.",
    timeline: [
      {
        phase: "Free Trial",
        duration: "Week 1-2",
        description: "Used Compliance Snapshot to assess current state"
      },
      {
        phase: "Setup",
        duration: "Week 3",
        description: "Entered staff and certification data (small team = quick setup)"
      },
      {
        phase: "Calendar Setup",
        duration: "Week 4",
        description: "Configured compliance calendar with all recurring deadlines"
      },
      {
        phase: "Routine Established",
        duration: "Month 2",
        description: "Weekly check-ins became part of regular workflow"
      },
      {
        phase: "Audit Ready",
        duration: "Month 3",
        description: "First survey passed with flying colors"
      }
    ],
    beforeMetrics: [
      { label: "Audit Readiness", value: "Unknown", description: "No way to assess compliance status at any time" },
      { label: "Evening/Weekend Work", value: "10+ hours", description: "Extra hours spent on compliance tasks" },
      { label: "Documentation System", value: "Paper", description: "Physical files with no backup or organization" },
      { label: "Peace of Mind", value: "None", description: "Constant worry about missing requirements" }
    ],
    afterMetrics: [
      { label: "Audit Readiness", value: "100%", description: "Always know exact compliance status", improvement: "Complete visibility" },
      { label: "Extra Hours", value: "1-2", description: "Minimal extra time needed for compliance", improvement: "8+ hours saved" },
      { label: "Documentation", value: "Digital", description: "Organized, searchable, backed up automatically", improvement: "Fully digitized" },
      { label: "Peace of Mind", value: "High", description: "Confident in compliance status year-round", improvement: "Life-changing" }
    ],
    keyResults: [
      "100% audit readiness at all times - always knows where agency stands",
      "Reduced compliance-related overtime by 80%",
      "Eliminated paper files with digital document management",
      "Improved work-life balance with automated tracking"
    ],
    toolsUsed: ["Compliance Snapshot", "Certification Tracker", "Compliance Calendar", "I-Will Tracker"],
    testimonialHighlight: "For small agencies like mine, this tool is a lifesaver. I finally have the structure I need without the enterprise price tag."
  },
  {
    id: "robert-martinez",
    name: "Robert Martinez",
    role: "Director of Operations",
    agency: "Premier Support Services",
    agencySize: "45 staff members",
    location: "Toledo, Ohio",
    industry: "Supported Living & ICF",
    quote: "The Idea Evaluator saved us from a costly mistake. We were about to expand too fast, but the compliance risk score made us pause and prepare properly first.",
    fullStory: "Premier Support Services had an opportunity to acquire another agency and expand into a new county. Robert was excited about the growth potential but concerned about the compliance implications. The AI Idea Evaluator helped him understand the risks before committing resources, ultimately saving the agency from a premature expansion that could have resulted in significant fines.",
    challenge: "The agency was offered an opportunity to acquire a struggling competitor. The financial projections looked good, but Robert didn't have a systematic way to evaluate the compliance risks. The pressure to decide quickly could have led to an expensive mistake - the target agency had hidden compliance issues that weren't immediately apparent.",
    solution: "Robert used the AI Idea Evaluator to assess the expansion scenario. The tool identified staffing, training, and documentation gaps that would have created compliance exposure. This led to a more thorough due diligence process and renegotiated terms.",
    timeline: [
      {
        phase: "Initial Analysis",
        duration: "Day 1",
        description: "Ran expansion scenario through AI Idea Evaluator"
      },
      {
        phase: "Risk Identification",
        duration: "Week 1",
        description: "Tool identified 12 compliance risk factors to investigate"
      },
      {
        phase: "Due Diligence",
        duration: "Week 2-4",
        description: "Deep dive into target agency's compliance status"
      },
      {
        phase: "Negotiation",
        duration: "Month 2",
        description: "Renegotiated deal terms based on findings"
      },
      {
        phase: "Structured Acquisition",
        duration: "Month 3-6",
        description: "Phased acquisition with compliance milestones"
      }
    ],
    beforeMetrics: [
      { label: "Risk Assessment", value: "Gut feel", description: "No structured way to evaluate compliance risks" },
      { label: "Expansion Timeline", value: "60 days", description: "Original aggressive timeline for acquisition" },
      { label: "Compliance Budget", value: "$0", description: "No dedicated budget for compliance gaps" },
      { label: "Potential Exposure", value: "Unknown", description: "Unaware of compliance risks in target agency" }
    ],
    afterMetrics: [
      { label: "Risk Assessment", value: "Data-driven", description: "AI-powered analysis of expansion risks", improvement: "Systematic approach" },
      { label: "Timeline", value: "180 days", description: "Phased approach with compliance checkpoints", improvement: "Avoided rushed mistakes" },
      { label: "Compliance Budget", value: "$25K", description: "Allocated funds for addressing gaps", improvement: "Prepared properly" },
      { label: "Savings", value: "$50K+", description: "Avoided fines from undiscovered issues", improvement: "Major cost avoidance" }
    ],
    keyResults: [
      "Avoided $50K+ in potential fines from undiscovered compliance issues",
      "Identified 12 critical risk factors before acquisition",
      "Negotiated $30K reduction in acquisition price based on findings",
      "Completed expansion successfully with zero compliance incidents"
    ],
    toolsUsed: ["AI Idea Evaluator", "Compliance Snapshot", "POC Helper", "Document Vault"],
    testimonialHighlight: "The compliance risk score made us pause and prepare properly. That pause saved us from a very expensive mistake."
  }
];

export const getCaseStudyById = (id: string): CaseStudy | undefined => {
  return caseStudies.find(study => study.id === id);
};
