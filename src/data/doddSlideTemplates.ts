export interface SlideTemplate {
  id: string;
  title: string;
  description: string;
  slideCount: number;
  icon: string; // lucide icon name
  category: "compliance" | "operations" | "training" | "reporting" | "outreach";
  slides: SlideTemplateSlide[];
}

export interface SlideTemplateSlide {
  title: string;
  content: string;
  layout: "title" | "content" | "two-column" | "image-left" | "chart" | "bullets";
  imageUrl?: string;
  notes?: string;
}

export const doddSlideTemplates: SlideTemplate[] = [
  {
    id: "dodd-compliance-overview",
    title: "DODD Compliance Overview",
    description: "Annual compliance review deck covering key DODD regulatory requirements for provider agencies",
    slideCount: 6,
    icon: "ShieldCheck",
    category: "compliance",
    slides: [
      { title: "DODD Compliance Overview", content: "Annual Regulatory Review — [Agency Name]", layout: "title", notes: "Welcome attendees. Introduce the purpose of the annual compliance review and set expectations for the session." },
      { title: "Key Regulatory Areas", content: "• OAC Rule Compliance\n• Person-Centered Planning\n• Health & Safety Standards\n• Rights & Dignity\n• Documentation Requirements", layout: "bullets", notes: "Walk through each regulatory area. Highlight any recent OAC rule changes that affect provider operations." },
      { title: "Current Compliance Status", content: "Overview of audit findings, corrective actions, and compliance scores across all service areas.", layout: "content", notes: "Present the latest audit scores. Call out areas of improvement and any recurring findings from the county board." },
      { title: "Risk Areas & Action Items", content: "Identify high-priority gaps and assign corrective action owners with target dates.", layout: "two-column", notes: "Use this slide to assign specific corrective actions. Ensure each item has a responsible party and deadline." },
      { title: "Training Requirements", content: "• DSP Core Competencies\n• Medication Administration\n• First Aid / CPR\n• Rights & Reporting\n• Person-Centered Thinking", layout: "bullets", notes: "Review training completion rates. Identify staff who are behind on required certifications." },
      { title: "Next Steps & Timeline", content: "Quarterly review schedule, upcoming audits, and continuous improvement goals.", layout: "content", notes: "Confirm the next review date. Summarize key takeaways and action items from today's meeting." },
    ],
  },
  {
    id: "dodd-isp-meeting",
    title: "ISP Meeting Presentation",
    description: "Individual Service Plan meeting template with person-centered planning framework",
    slideCount: 7,
    icon: "Users",
    category: "operations",
    slides: [
      { title: "Individual Service Plan Meeting", content: "[Individual Name] — Annual ISP Review", layout: "title" },
      { title: "About Me", content: "Personal preferences, strengths, important relationships, and what matters most.", layout: "content" },
      { title: "My Goals & Dreams", content: "Personal outcomes identified through discovery and person-centered planning.", layout: "two-column" },
      { title: "Services & Supports", content: "Current service authorizations, provider assignments, and support schedules.", layout: "bullets" },
      { title: "Health & Safety", content: "Medical needs, behavioral supports, emergency protocols, and risk mitigation.", layout: "content" },
      { title: "Rights & Responsibilities", content: "Review of individual rights, any restrictions, and due process protections.", layout: "bullets" },
      { title: "Action Items & Next Meeting", content: "Assigned tasks, responsible parties, deadlines, and next ISP review date.", layout: "content" },
    ],
  },
  {
    id: "dodd-new-employee-orientation",
    title: "New Employee Orientation",
    description: "Onboarding deck for new DSPs covering agency policies, DODD rules, and role expectations",
    slideCount: 8,
    icon: "GraduationCap",
    category: "training",
    slides: [
      { title: "Welcome to [Agency Name]", content: "New Employee Orientation — Direct Support Professional", layout: "title" },
      { title: "Our Mission & Values", content: "Agency mission, vision, and commitment to person-centered supports.", layout: "content" },
      { title: "DODD & Provider Regulations", content: "• Ohio Administrative Code\n• Provider Certification Standards\n• Incident Reporting (MUI/UI)\n• Documentation Requirements", layout: "bullets" },
      { title: "Individual Rights", content: "Understanding and protecting the rights of individuals with developmental disabilities.", layout: "content" },
      { title: "Health & Safety Protocols", content: "Medication administration, emergency procedures, infection control, and safety planning.", layout: "two-column" },
      { title: "Person-Centered Practices", content: "Discovery, active listening, supporting choice, and promoting independence.", layout: "content" },
      { title: "Documentation & EVV", content: "Electronic Visit Verification, service documentation, and billing compliance.", layout: "bullets" },
      { title: "Resources & Next Steps", content: "Training schedule, key contacts, mentor assignment, and 90-day checklist.", layout: "content" },
    ],
  },
  {
    id: "dodd-incident-reporting",
    title: "MUI/UI Reporting Training",
    description: "Major Unusual Incident and Unusual Incident reporting procedures and requirements",
    slideCount: 6,
    icon: "AlertTriangle",
    category: "compliance",
    slides: [
      { title: "MUI/UI Reporting", content: "Incident Reporting Procedures & Requirements", layout: "title" },
      { title: "What is an MUI?", content: "Major Unusual Incidents: definitions, categories, and examples under OAC 5123:2-17-02.", layout: "content" },
      { title: "What is a UI?", content: "Unusual Incidents: definitions, thresholds, and documentation requirements.", layout: "content" },
      { title: "Reporting Timeline", content: "• Immediately notify supervisor\n• File initial report within 4 hours (MUI)\n• Submit to county board within 24 hours\n• Complete investigation within 30 days", layout: "bullets" },
      { title: "Investigation Process", content: "Steps for conducting thorough investigations, interviewing witnesses, and documenting findings.", layout: "two-column" },
      { title: "Prevention & Follow-Up", content: "Corrective actions, pattern analysis, and continuous quality improvement strategies.", layout: "content" },
    ],
  },
  {
    id: "dodd-board-presentation",
    title: "Board of Directors Report",
    description: "Quarterly board presentation with agency performance metrics, financials, and strategic updates",
    slideCount: 7,
    icon: "BarChart3",
    category: "reporting",
    slides: [
      { title: "Quarterly Board Report", content: "[Agency Name] — Q[X] [Year]", layout: "title" },
      { title: "Executive Summary", content: "Key highlights, challenges, and accomplishments from the quarter.", layout: "content" },
      { title: "Individuals Served", content: "Census data, new admissions, discharges, and service utilization trends.", layout: "chart" },
      { title: "Financial Overview", content: "Revenue, expenses, Medicaid billing, and budget variance analysis.", layout: "two-column" },
      { title: "Workforce Update", content: "• Staffing levels & vacancies\n• Turnover rate\n• Training compliance\n• DSP wage benchmarks", layout: "bullets" },
      { title: "Compliance & Quality", content: "Audit results, incident trends, corrective actions, and accreditation status.", layout: "content" },
      { title: "Strategic Priorities", content: "Upcoming goals, expansion plans, technology initiatives, and advocacy efforts.", layout: "content" },
    ],
  },
  {
    id: "dodd-rights-training",
    title: "Individual Rights Training",
    description: "Staff training on the rights of individuals with developmental disabilities under Ohio law",
    slideCount: 6,
    icon: "Scale",
    category: "training",
    slides: [
      { title: "Individual Rights Training", content: "Protecting the Rights of People We Support", layout: "title" },
      { title: "Legal Foundation", content: "Ohio Revised Code 5123.62 — Rights of individuals with developmental disabilities.", layout: "content" },
      { title: "Core Rights", content: "• Right to be treated with dignity\n• Right to privacy\n• Right to make choices\n• Right to access personal funds\n• Right to a safe environment", layout: "bullets" },
      { title: "Rights Restrictions", content: "When and how rights may be limited, due process requirements, and committee review.", layout: "two-column" },
      { title: "Reporting Violations", content: "How to recognize and report rights violations, abuse, neglect, and exploitation.", layout: "content" },
      { title: "Your Role", content: "Everyday practices that uphold dignity, promote choice, and protect individual rights.", layout: "content" },
    ],
  },
  {
    id: "dodd-evv-training",
    title: "EVV System Training",
    description: "Electronic Visit Verification training for staff on clock-in/out, documentation, and compliance",
    slideCount: 5,
    icon: "MapPin",
    category: "operations",
    slides: [
      { title: "EVV System Training", content: "Electronic Visit Verification — Staff Guide", layout: "title" },
      { title: "What is EVV?", content: "Federal 21st Century Cures Act mandate, Ohio's implementation, and why it matters.", layout: "content" },
      { title: "How to Use the System", content: "• Clock in/out procedures\n• GPS verification\n• Service code selection\n• Supervisor approvals", layout: "bullets" },
      { title: "Common Issues & Fixes", content: "Missed clock-ins, GPS errors, manual entry requests, and exception handling.", layout: "two-column" },
      { title: "Compliance & Best Practices", content: "Audit requirements, accuracy standards, and tips for consistent documentation.", layout: "content" },
    ],
  },
  {
    id: "dodd-community-outreach",
    title: "Community Partnership Pitch",
    description: "Outreach presentation for building partnerships with community organizations and stakeholders",
    slideCount: 6,
    icon: "Handshake",
    category: "outreach",
    slides: [
      { title: "Community Partnership", content: "[Agency Name] — Building Inclusive Communities", layout: "title" },
      { title: "Who We Are", content: "Agency overview, history, mission, and the individuals and families we serve.", layout: "content" },
      { title: "Our Services", content: "• Residential supports\n• Day services & employment\n• Community integration\n• Transportation\n• Respite care", layout: "bullets" },
      { title: "Why Partner With Us", content: "Benefits of inclusion, success stories, and the impact of community partnerships.", layout: "two-column" },
      { title: "Partnership Opportunities", content: "Volunteer programs, employment partnerships, venue access, and sponsorships.", layout: "content" },
      { title: "Get Involved", content: "Contact information, next steps, and how to start a conversation about partnership.", layout: "content" },
    ],
  },
  {
    id: "dodd-medicaid-billing",
    title: "Medicaid Billing Overview",
    description: "Training deck on Medicaid waiver billing, service codes, and reimbursement procedures",
    slideCount: 6,
    icon: "Receipt",
    category: "reporting",
    slides: [
      { title: "Medicaid Billing Overview", content: "Waiver Services Billing & Reimbursement", layout: "title" },
      { title: "Ohio Medicaid Waivers", content: "IO, Level 1, SELF, and Transitions waivers — eligibility and service coverage.", layout: "content" },
      { title: "Service Codes & Rates", content: "• Common HCPCS codes\n• Unit definitions (15-min, daily, monthly)\n• Rate schedules by waiver\n• Modifier requirements", layout: "bullets" },
      { title: "Documentation Requirements", content: "What must be documented, ISP alignment, and supporting evidence for billing.", layout: "two-column" },
      { title: "Claims Submission", content: "Filing timelines, electronic submission, denial management, and appeals process.", layout: "content" },
      { title: "Compliance & Audits", content: "Common audit findings, recoupment risks, and best practices for billing accuracy.", layout: "content" },
    ],
  },
  {
    id: "dodd-strategic-planning",
    title: "Agency Strategic Plan",
    description: "Annual strategic planning presentation covering goals, initiatives, and performance metrics",
    slideCount: 7,
    icon: "Target",
    category: "operations",
    slides: [
      { title: "Strategic Plan [Year]", content: "[Agency Name] — Charting Our Future", layout: "title" },
      { title: "Mission, Vision & Values", content: "Reaffirming our commitment to person-centered excellence and community inclusion.", layout: "content" },
      { title: "Year in Review", content: "Key accomplishments, growth metrics, and lessons learned from the past year.", layout: "chart" },
      { title: "SWOT Analysis", content: "Strengths, weaknesses, opportunities, and threats facing the agency.", layout: "two-column" },
      { title: "Strategic Priorities", content: "• Workforce development\n• Technology modernization\n• Service expansion\n• Quality improvement\n• Financial sustainability", layout: "bullets" },
      { title: "Implementation Roadmap", content: "Quarterly milestones, responsible teams, resource allocation, and KPIs.", layout: "content" },
      { title: "Measuring Success", content: "Dashboard metrics, reporting cadence, and accountability framework.", layout: "content" },
    ],
  },
];
