export type TrafficLight = "green" | "yellow" | "red";

export interface ComplianceDomain {
  id: string;
  title: string;
  description: string;
  scaleKey: "Structure" | "Compliance" | "Accountability" | "Leadership" | "Excellence";
}

export interface ComplianceQuestion {
  id: string;
  domainId: string;
  text: string;
  hint: string;
  oacReference?: string;
}

export interface AdvisorCTA {
  label: string;
  /** App route the user should land on. Use /consultation by default. */
  path: string;
  /** Optional descriptor of the service (used as ?service= query param). */
  service?: string;
}

export interface ServiceLink {
  label: string;
  path: string;
  /** Plain-language reason this link helps for the current status. */
  reason: string;
}

export interface PlainRecommendation {
  /** One-sentence plain-language summary of the situation. */
  summary: string;
  /** 2-4 concrete next steps the user can take this week. */
  nextSteps: string[];
  /** In-app services / pages that directly help with this status. */
  services: ServiceLink[];
}

export interface RecommendationSet {
  domainId: string;
  forGreen: string;
  forYellow: string;
  forRed: string;
  /** Plain-language recommendation per status (summary + steps + service links). */
  plain: Record<TrafficLight, PlainRecommendation>;
  /** Per-status CTA pointing the user to the right advisor service. */
  advisor: Record<TrafficLight, AdvisorCTA>;
  /** Hash anchor on /scale-effect-blueprint that highlights this domain's section. */
  blueprintFocus: string;
}

export interface ChecklistItem {
  id: string;
  domainId: string;
  text: string;
  oacReference?: string;
  priority: "critical" | "high" | "medium";
}

export const domains: ComplianceDomain[] = [
  {
    id: "structure",
    title: "Organizational Structure",
    description: "Policies, procedures, and documentation that form your operational foundation.",
    scaleKey: "Structure",
  },
  {
    id: "compliance",
    title: "Regulatory Compliance",
    description: "Adherence to Ohio DODD rules, certifications, and reporting requirements.",
    scaleKey: "Compliance",
  },
  {
    id: "accountability",
    title: "Staff Accountability",
    description: "Training records, performance tracking, and supervision documentation.",
    scaleKey: "Accountability",
  },
  {
    id: "leadership",
    title: "Leadership Development",
    description: "Succession planning, leadership training, and organizational vision.",
    scaleKey: "Leadership",
  },
  {
    id: "excellence",
    title: "Service Excellence",
    description: "Quality of care metrics, individual outcomes, and continuous improvement.",
    scaleKey: "Excellence",
  },
];

export const questions: ComplianceQuestion[] = [
  // Structure questions (4) - Focus on foundational documentation
  {
    id: "s1",
    domainId: "structure",
    text: "Are all agency policies documented, current, and accessible to staff?",
    hint: "Think about your policy manual and how staff access it.",
    oacReference: "OAC 5123-2-02",
  },
  {
    id: "s2",
    domainId: "structure",
    text: "Do you have a formal organizational chart that reflects current roles and reporting relationships?",
    hint: "Consider if your org chart matches who actually does what.",
    oacReference: "OAC 5123-2-02(A)(1)",
  },
  {
    id: "s3",
    domainId: "structure",
    text: "Are job descriptions current and aligned with actual duties performed?",
    hint: "When were job descriptions last reviewed?",
    oacReference: "OAC 5123-2-02(A)(2)",
  },
  {
    id: "s4",
    domainId: "structure",
    text: "Do you have documented emergency procedures and evacuation plans?",
    hint: "Consider fire drills, natural disasters, medical emergencies.",
    oacReference: "OAC 5123-17-02(I)",
  },

  // Compliance questions (4) - Focus on critical regulatory requirements
  {
    id: "c1",
    domainId: "compliance",
    text: "Are all required staff certifications current and properly filed (CPR, First Aid, DODD trainings)?",
    hint: "Think CPR, First Aid, medication administration, etc.",
    oacReference: "OAC 5123-2-08",
  },
  {
    id: "c2",
    domainId: "compliance",
    text: "Are Major Unusual Incidents (MUIs) reported within required timeframes?",
    hint: "Consider your MUI reporting process and response times.",
    oacReference: "OAC 5123-17-02",
  },
  {
    id: "c3",
    domainId: "compliance",
    text: "Are background checks completed and documented for all staff before working with individuals?",
    hint: "BCI/FBI checks, ABUSER registry checks, etc.",
    oacReference: "OAC 5123-2-02(C)",
  },
  {
    id: "c4",
    domainId: "compliance",
    text: "Do you maintain compliant documentation for all billable services?",
    hint: "Service notes, ISP documentation, billing records.",
    oacReference: "OAC 5123-9-33",
  },

  // Accountability questions (4) - Focus on staff oversight
  {
    id: "a1",
    domainId: "accountability",
    text: "Do all staff have documented annual performance reviews completed within required timeframes?",
    hint: "When was the last review cycle completed?",
    oacReference: "OAC 5123-2-02(A)",
  },
  {
    id: "a2",
    domainId: "accountability",
    text: "Is supervision documented for all direct support professionals with required frequency?",
    hint: "Think about supervision logs and meeting notes.",
    oacReference: "OAC 5123-2-08(D)",
  },
  {
    id: "a3",
    domainId: "accountability",
    text: "Are training completions tracked and easily reportable for survey requests?",
    hint: "Could you produce a training report today?",
    oacReference: "OAC 5123-2-08",
  },
  {
    id: "a4",
    domainId: "accountability",
    text: "Are medication administration records reviewed regularly for errors or patterns?",
    hint: "MAR audits, error tracking, follow-up actions.",
    oacReference: "OAC 5123-2-08(G)",
  },

  // Leadership questions (4) - Focus on organizational health
  {
    id: "l1",
    domainId: "leadership",
    text: "Do you have a documented succession plan for key positions?",
    hint: "What happens if a director leaves unexpectedly?",
    oacReference: "OAC 5123-2-02(A)",
  },
  {
    id: "l2",
    domainId: "leadership",
    text: "Is there a clear mission and vision statement that staff can articulate?",
    hint: "Ask three staff members - would they give similar answers?",
    oacReference: "OAC 5123-2-02(A)(1)",
  },
  {
    id: "l3",
    domainId: "leadership",
    text: "Is there a documented communication structure for disseminating information to all levels?",
    hint: "Staff meetings, newsletters, policy updates, etc.",
    oacReference: "OAC 5123-2-02",
  },
  {
    id: "l4",
    domainId: "leadership",
    text: "Do leaders model compliance behavior and hold themselves accountable?",
    hint: "Consider whether leadership completes required trainings, follows policies.",
  },

  // Excellence questions (4) - Focus on individual outcomes
  {
    id: "e1",
    domainId: "excellence",
    text: "Do you track and review individual outcomes against ISP goals regularly?",
    hint: "How do you measure if individuals are meeting their goals?",
    oacReference: "OAC 5123-2-03",
  },
  {
    id: "e2",
    domainId: "excellence",
    text: "Is there a quality improvement process with documented findings and action plans?",
    hint: "Think about how you identify and address service gaps.",
    oacReference: "OAC 5123-2-02(D)",
  },
  {
    id: "e3",
    domainId: "excellence",
    text: "Are ISPs reviewed and updated timely with individual and team input?",
    hint: "Consider the annual ISP process and interim reviews.",
    oacReference: "OAC 5123-2-03(C)",
  },
  {
    id: "e4",
    domainId: "excellence",
    text: "Do you track and trend incident data to identify patterns and prevent recurrence?",
    hint: "UI trending, root cause analysis, preventive actions.",
    oacReference: "OAC 5123-17-02(K)",
  },
];

export const recommendations: RecommendationSet[] = [
  {
    domainId: "structure",
    forGreen: "Your organizational structure is solid. The SCALE Effect Blueprint can help you leverage this foundation to scale your impact while maintaining compliance.",
    forYellow: "Your structure needs some attention. Focused Driven Compliance Advisors can help you build a policy framework that survives any audit.",
    forRed: "Structural gaps put your agency at risk. Let's schedule a Structure Assessment to identify critical documentation needs before your next survey.",
    plain: {
      green: {
        summary: "Your foundation is strong — policies, org chart, and emergency plans are working.",
        nextSteps: [
          "Schedule the next annual policy review on your calendar.",
          "Capture what's working so a new hire could replicate it.",
        ],
        services: [
          { label: "Open Compliance Hub", path: "/compliance", reason: "Keep tracking your policy review dates in one place." },
          { label: "Run a Mock Audit", path: "/mock-audit", reason: "Confirm your structure holds up under a real audit walkthrough." },
        ],
      },
      yellow: {
        summary: "Your structure mostly works, but a few documents are stale or hard to find.",
        nextSteps: [
          "List every policy older than 12 months and assign an owner.",
          "Update the org chart to match who actually does the work today.",
          "Post emergency procedures where staff can see them.",
        ],
        services: [
          { label: "Compliance Hub", path: "/compliance", reason: "Centralizes policies and review dates." },
          { label: "Org Chart Builder", path: "/org-chart", reason: "Quickly redraw reporting lines to match reality." },
        ],
      },
      red: {
        summary: "Critical structural documents are missing or out of date — surveyors will notice.",
        nextSteps: [
          "Pull your policy manual today and flag every section that's outdated or missing.",
          "Rebuild your org chart and job descriptions before your next survey.",
          "Write or refresh emergency and evacuation procedures this week.",
        ],
        services: [
          { label: "Compliance Hub", path: "/compliance", reason: "Start a structured remediation plan." },
          { label: "Mock Audit", path: "/mock-audit", reason: "See exactly which structure items would fail today." },
          { label: "Talk to a Compliance Advisor", path: "/consultation", reason: "Get hands-on help rebuilding your foundation." },
        ],
      },
    },
    advisor: {
      green: { label: "Scale your foundation", path: "/consultation", service: "structure-scale" },
      yellow: { label: "Talk to a Compliance Advisor", path: "/consultation", service: "structure-policy-framework" },
      red: { label: "Book a Structure Assessment", path: "/consultation", service: "structure-assessment" },
    },
    blueprintFocus: "structure",
  },
  {
    domainId: "compliance",
    forGreen: "Your compliance systems are working well. Consider the SCALE Effect Blueprint to optimize your processes and reduce administrative burden.",
    forYellow: "Some compliance gaps need addressing. Our Compliance Audit Prep service can help you close these gaps before surveyors find them.",
    forRed: "Significant compliance risks detected. Contact Focused Driven Compliance Advisors immediately for a comprehensive compliance remediation plan.",
    plain: {
      green: {
        summary: "Certifications, MUI reporting, and background checks are on track.",
        nextSteps: [
          "Set calendar reminders 60 days before each certification expires.",
          "Run a quarterly spot-check on MUI reporting timeliness.",
        ],
        services: [
          { label: "Training Matrix", path: "/training-matrix", reason: "Watch upcoming certification expirations." },
          { label: "MUI / Incident Reporting", path: "/incident-reporting", reason: "Keep your incident response process sharp." },
        ],
      },
      yellow: {
        summary: "A few compliance items are slipping — likely certifications or documentation.",
        nextSteps: [
          "Pull a list of every staff certification expiring in the next 90 days.",
          "Audit 5 recent service notes for billing-ready documentation.",
          "Confirm BCI/FBI checks are on file for every active staff member.",
        ],
        services: [
          { label: "Training Matrix", path: "/training-matrix", reason: "See expiring certifications at a glance." },
          { label: "Mock Audit", path: "/mock-audit", reason: "Find the documentation gaps before surveyors do." },
          { label: "MUI Reporting", path: "/mui-reporting", reason: "Tighten your incident reporting timeliness." },
        ],
      },
      red: {
        summary: "You have compliance risks that could trigger citations or denied claims.",
        nextSteps: [
          "Stop scheduling any staff with expired or missing certifications today.",
          "Run a full background-check audit and resolve every gap this week.",
          "Review the last 30 days of MUI reports for late or missing submissions.",
        ],
        services: [
          { label: "Mock Audit", path: "/mock-audit", reason: "Get a prioritized list of what to fix first." },
          { label: "Compliance Hub", path: "/compliance", reason: "Track remediation in one place." },
          { label: "Talk to a Compliance Advisor", path: "/consultation", reason: "Bring in expert help before your next survey." },
        ],
      },
    },
    advisor: {
      green: { label: "Optimize your compliance ops", path: "/consultation", service: "compliance-optimization" },
      yellow: { label: "Get Compliance Audit Prep", path: "/consultation", service: "compliance-audit-prep" },
      red: { label: "Request a Remediation Plan", path: "/consultation", service: "compliance-remediation" },
    },
    blueprintFocus: "compliance",
  },
  {
    domainId: "accountability",
    forGreen: "Strong accountability systems in place. The 5 Persona Types Architecture Assessment can help your leaders maximize team performance.",
    forYellow: "Accountability documentation needs improvement. Our HR Compliance Package includes templates and systems to track staff performance.",
    forRed: "Critical accountability gaps found. This is often cited in surveys. Let us help you build supervision and performance systems that work.",
    plain: {
      green: {
        summary: "Reviews, supervision logs, and training tracking are running smoothly.",
        nextSteps: [
          "Confirm every DSP has a documented supervision touchpoint this month.",
          "Pick one accountability metric to share with leaders monthly.",
        ],
        services: [
          { label: "HR Hub", path: "/hr-hub", reason: "Keep performance reviews on schedule." },
          { label: "Training Matrix", path: "/training-matrix", reason: "Maintain your training-completion baseline." },
        ],
      },
      yellow: {
        summary: "Supervision or performance reviews are inconsistent across staff.",
        nextSteps: [
          "Build a 12-month supervision schedule with named supervisors.",
          "Identify staff overdue for an annual review and book them this month.",
          "Confirm MAR audits are happening on a fixed cadence.",
        ],
        services: [
          { label: "HR Hub", path: "/hr-hub", reason: "Track reviews, supervision, and corrective actions." },
          { label: "Training Matrix", path: "/training-matrix", reason: "Make training completions reportable on demand." },
        ],
      },
      red: {
        summary: "Supervision and performance documentation is too thin to defend in a survey.",
        nextSteps: [
          "Inventory every active staff member and flag who has no documented supervision.",
          "Schedule overdue annual reviews within the next 30 days.",
          "Stand up a simple MAR audit log starting this week.",
        ],
        services: [
          { label: "HR Hub", path: "/hr-hub", reason: "Centralize supervision and review tracking." },
          { label: "Mock Audit", path: "/mock-audit", reason: "See which accountability gaps would be cited first." },
          { label: "Talk to a Compliance Advisor", path: "/consultation", reason: "Get help building a supervision system that sticks." },
        ],
      },
    },
    advisor: {
      green: { label: "Take the 5 Persona Assessment", path: "/consultation", service: "persona-assessment" },
      yellow: { label: "Get the HR Compliance Package", path: "/consultation", service: "hr-compliance-package" },
      red: { label: "Build a Supervision System", path: "/consultation", service: "accountability-system-build" },
    },
    blueprintFocus: "accountability",
  },
  {
    domainId: "leadership",
    forGreen: "Your leadership pipeline is healthy. Take the 5 Persona Types Architecture Assessment to further develop your leadership team's strengths.",
    forYellow: "Leadership development opportunities exist. The SCALE Effect Blueprint includes leadership frameworks tailored for DODD agencies.",
    forRed: "Leadership infrastructure needs attention. Succession planning protects your agency. Let's talk about building your leadership bench.",
    plain: {
      green: {
        summary: "You have a clear vision, working communication, and a leadership bench.",
        nextSteps: [
          "Refresh the succession plan with names for every key role.",
          "Pick one rising leader to invest in this quarter.",
        ],
        services: [
          { label: "Leadership Center", path: "/leadership", reason: "Develop your bench with structured frameworks." },
          { label: "Coaching Hub", path: "/coach", reason: "Pair leaders with a coach for accelerated growth." },
        ],
      },
      yellow: {
        summary: "Leadership exists, but succession and communication structures are informal.",
        nextSteps: [
          "Document who would step in tomorrow if any director left.",
          "Set a recurring all-hands rhythm so info reaches every level.",
          "Confirm leaders are completing the same trainings staff are required to complete.",
        ],
        services: [
          { label: "Leadership Center", path: "/leadership", reason: "Build leadership development into your operating rhythm." },
          { label: "Learning Hub", path: "/learn", reason: "Assign leadership courses with progress tracking." },
        ],
      },
      red: {
        summary: "If a key leader left tomorrow, your agency would struggle to keep going.",
        nextSteps: [
          "Write a one-page succession plan for each director-level role this week.",
          "Confirm or refresh your mission/vision so staff can repeat it.",
          "Stand up a monthly leadership meeting with notes you can share.",
        ],
        services: [
          { label: "Leadership Center", path: "/leadership", reason: "Use proven frameworks instead of starting from scratch." },
          { label: "Coaching Hub", path: "/coach", reason: "Get coaching support while you rebuild the bench." },
          { label: "Talk to a Compliance Advisor", path: "/consultation", reason: "Plan succession with someone who's done it before." },
        ],
      },
    },
    advisor: {
      green: { label: "Develop your leaders", path: "/leadership", service: "leadership-development" },
      yellow: { label: "See Leadership Frameworks", path: "/leadership", service: "leadership-frameworks" },
      red: { label: "Plan Leadership Succession", path: "/consultation", service: "leadership-succession" },
    },
    blueprintFocus: "leadership",
  },
  {
    domainId: "excellence",
    forGreen: "You're delivering excellent outcomes. The SCALE Effect Blueprint can help you document and replicate your success across all programs.",
    forYellow: "Quality improvement systems need strengthening. Our Excellence Framework helps you measure what matters and improve continuously.",
    forRed: "Service quality metrics need immediate attention. Individual outcomes drive everything. Let us help you build person-centered excellence systems.",
    plain: {
      green: {
        summary: "ISP outcomes, QI processes, and incident trending are all active.",
        nextSteps: [
          "Pick one outcome metric to highlight in your next leadership meeting.",
          "Document what makes your top program work so others can copy it.",
        ],
        services: [
          { label: "Compliance Hub", path: "/compliance", reason: "Keep ISP and outcome tracking visible." },
          { label: "Incident Reporting", path: "/incident-reporting", reason: "Continue trending incident data for prevention." },
        ],
      },
      yellow: {
        summary: "Outcomes are tracked, but reviews and improvement actions are inconsistent.",
        nextSteps: [
          "Set a monthly cadence to review ISP progress against goals.",
          "Document one quality-improvement action per quarter with an owner.",
          "Pull incident data and look for patterns in the last 90 days.",
        ],
        services: [
          { label: "Compliance Hub", path: "/compliance", reason: "Track ISP timeliness and outcome reviews." },
          { label: "Incident Reporting", path: "/incident-reporting", reason: "Spot incident patterns before they become citations." },
        ],
      },
      red: {
        summary: "Individual outcomes and quality systems aren't being tracked consistently.",
        nextSteps: [
          "Identify every individual whose ISP review is overdue and schedule it.",
          "Stand up a simple incident-trending log this week.",
          "Define one quality metric you can report on every month.",
        ],
        services: [
          { label: "Compliance Hub", path: "/compliance", reason: "Centralize ISP and quality tracking." },
          { label: "Incident Reporting", path: "/incident-reporting", reason: "Start trending incidents to prevent recurrence." },
          { label: "Talk to a Compliance Advisor", path: "/consultation", reason: "Build person-centered quality systems with help." },
        ],
      },
    },
    advisor: {
      green: { label: "Replicate what's working", path: "/consultation", service: "excellence-replication" },
      yellow: { label: "Get the Excellence Framework", path: "/consultation", service: "excellence-framework" },
      red: { label: "Build Person-Centered Systems", path: "/consultation", service: "excellence-person-centered" },
    },
    blueprintFocus: "excellence",
  },
];

export const checklists: ChecklistItem[] = [
  // Structure checklist
  { id: "sc1", domainId: "structure", text: "Policy manual reviewed and updated within last 12 months", oacReference: "OAC 5123-2-02", priority: "critical" },
  { id: "sc2", domainId: "structure", text: "Organizational chart current with all positions filled", oacReference: "OAC 5123-2-02(A)(1)", priority: "high" },
  { id: "sc3", domainId: "structure", text: "Job descriptions on file for all positions", oacReference: "OAC 5123-2-02(A)(2)", priority: "high" },
  { id: "sc4", domainId: "structure", text: "Emergency procedures posted and staff trained", oacReference: "OAC 5123-17-02(I)", priority: "critical" },
  { id: "sc5", domainId: "structure", text: "Policy acknowledgment signatures on file", priority: "medium" },
  { id: "sc6", domainId: "structure", text: "Corporate compliance program documented", oacReference: "OAC 5123-2-02", priority: "high" },

  // Compliance checklist
  { id: "cc1", domainId: "compliance", text: "All staff certifications current (CPR, First Aid, Med Admin)", oacReference: "OAC 5123-2-08", priority: "critical" },
  { id: "cc2", domainId: "compliance", text: "Background checks complete for all staff", oacReference: "OAC 5123-2-02(C)", priority: "critical" },
  { id: "cc3", domainId: "compliance", text: "MUI reporting system in place with timely submissions", oacReference: "OAC 5123-17-02", priority: "critical" },
  { id: "cc4", domainId: "compliance", text: "Service documentation complete and billable", oacReference: "OAC 5123-9-33", priority: "high" },
  { id: "cc5", domainId: "compliance", text: "Rights restrictions properly documented and approved", oacReference: "OAC 5123-2-06", priority: "critical" },
  { id: "cc6", domainId: "compliance", text: "Certification expiration tracking system active", oacReference: "OAC 5123-2-08(C)", priority: "high" },

  // Accountability checklist
  { id: "ac1", domainId: "accountability", text: "Annual performance reviews completed for all staff", oacReference: "OAC 5123-2-02(A)", priority: "high" },
  { id: "ac2", domainId: "accountability", text: "DSP supervision documented at required frequency", oacReference: "OAC 5123-2-08(D)", priority: "critical" },
  { id: "ac3", domainId: "accountability", text: "Training tracking system current and reportable", oacReference: "OAC 5123-2-08", priority: "high" },
  { id: "ac4", domainId: "accountability", text: "Corrective action process documented and followed", priority: "medium" },
  { id: "ac5", domainId: "accountability", text: "MAR audits conducted regularly", oacReference: "OAC 5123-2-08(G)", priority: "high" },
  { id: "ac6", domainId: "accountability", text: "Staff scheduling ensures adequate coverage", priority: "medium" },

  // Leadership checklist
  { id: "lc1", domainId: "leadership", text: "Succession plan documented for key positions", oacReference: "OAC 5123-2-02(A)", priority: "medium" },
  { id: "lc2", domainId: "leadership", text: "Mission and vision statements current and communicated", oacReference: "OAC 5123-2-02(A)(1)", priority: "medium" },
  { id: "lc3", domainId: "leadership", text: "Strategic plan with measurable goals", priority: "medium" },
  { id: "lc4", domainId: "leadership", text: "Leadership development program in place", priority: "medium" },
  { id: "lc5", domainId: "leadership", text: "Regular staff communication structure documented", oacReference: "OAC 5123-2-02", priority: "high" },
  { id: "lc6", domainId: "leadership", text: "Leadership compliance training current", priority: "high" },

  // Excellence checklist
  { id: "ec1", domainId: "excellence", text: "ISP outcomes tracked and reviewed regularly", oacReference: "OAC 5123-2-03", priority: "critical" },
  { id: "ec2", domainId: "excellence", text: "Quality improvement process with documented actions", oacReference: "OAC 5123-2-02(D)", priority: "high" },
  { id: "ec3", domainId: "excellence", text: "Individual/family satisfaction surveys conducted", oacReference: "OAC 5123-2-03", priority: "medium" },
  { id: "ec4", domainId: "excellence", text: "ISPs current and reviewed timely", oacReference: "OAC 5123-2-03(C)", priority: "critical" },
  { id: "ec5", domainId: "excellence", text: "Incident trending and prevention program active", oacReference: "OAC 5123-17-02(K)", priority: "high" },
  { id: "ec6", domainId: "excellence", text: "Person-centered practices documented and trained", oacReference: "OAC 5123-2-03(A)", priority: "high" },
];

export const getQuestionsByDomain = (domainId: string): ComplianceQuestion[] => {
  return questions.filter((q) => q.domainId === domainId);
};

export const getDomainById = (domainId: string): ComplianceDomain | undefined => {
  return domains.find((d) => d.id === domainId);
};

export const getRecommendation = (domainId: string, status: TrafficLight): string => {
  const rec = recommendations.find((r) => r.domainId === domainId);
  if (!rec) return "";
  
  switch (status) {
    case "green":
      return rec.forGreen;
    case "yellow":
      return rec.forYellow;
    case "red":
      return rec.forRed;
  }
};

export const getAdvisorCTA = (domainId: string, status: TrafficLight): AdvisorCTA | null => {
  const rec = recommendations.find((r) => r.domainId === domainId);
  return rec?.advisor[status] ?? null;
};

export const getPlainRecommendation = (
  domainId: string,
  status: TrafficLight,
): PlainRecommendation | null => {
  const rec = recommendations.find((r) => r.domainId === domainId);
  return rec?.plain[status] ?? null;
};

export const getBlueprintLink = (domainId: string, status: TrafficLight): string => {
  const rec = recommendations.find((r) => r.domainId === domainId);
  const focus = rec?.blueprintFocus ?? domainId;
  return `/scale-effect-blueprint?focus=${encodeURIComponent(focus)}&${encodeURIComponent(domainId)}=${status}`;
};

export const getChecklistByDomain = (domainId: string): ChecklistItem[] => {
  return checklists.filter((c) => c.domainId === domainId);
};

export const getChecklistByStatus = (domainId: string, status: TrafficLight): ChecklistItem[] => {
  const items = getChecklistByDomain(domainId);
  if (status === "red") return items; // Show all for red
  if (status === "yellow") return items.filter(i => i.priority === "critical" || i.priority === "high");
  return items.filter(i => i.priority === "critical"); // Green just shows critical maintenance items
};

// ============================================================================
// BILLING GLOSSARY — used by /nursing-billing Quick Billing Glossary section
// ============================================================================

export type BillingGlossaryEntry = {
  term: string;
  def: string;
  scenarios: string[]; // anchor IDs of related scenarios on NursingBillingPage
};

export const BILLING_GLOSSARY: BillingGlossaryEntry[] = [
  {
    term: "Incident-to",
    def: "Billing an NP/PA visit under the supervising physician's NPI at 100% of the fee schedule. Requires the MD to be physically present in the office suite (not just on call), the patient to be established with the MD, and the MD to have initiated the plan of care. Common audit target.",
    scenarios: ["scenario-3", "scenario-5"],
  },
  {
    term: "SA Modifier",
    def: "Ohio Medicaid modifier appended when a Nurse Practitioner bills independently under their own NPI (not incident-to a physician). Without SA, claims may be underpaid at 85% or denied.",
    scenarios: ["scenario-1", "scenario-2", "scenario-3", "scenario-5"],
  },
  {
    term: "Add-on Code (+)",
    def: "A CPT code (prefixed with +) that CANNOT be billed alone — it must accompany a primary code on the same date of service. Example: +90833 (30-min therapy add-on) requires an E&M code like 99214 or 90792.",
    scenarios: ["scenario-2"],
  },
  {
    term: "T-Code Overlap",
    def: "When DODD waiver T-codes (T1001-T1003) are billed for the same time window as Medicaid State Plan or Medicare codes (G0299, 99214). This creates a duplicate-service denial. Pick one funding source per visit.",
    scenarios: ["scenario-1", "scenario-4"],
  },
  {
    term: "E&M (Evaluation & Management)",
    def: "The CPT code family (99202-99215) used for office visits. Level is driven by complexity of medical decision-making OR total time spent on the date of encounter.",
    scenarios: ["scenario-1", "scenario-3", "scenario-5"],
  },
  {
    term: "Modifier 95",
    def: "Indicates a service was delivered via synchronous (real-time) audiovisual telehealth. Append to the CPT code. For audio-only behavioral health, use modifier 93 instead.",
    scenarios: ["scenario-2", "scenario-3", "scenario-5"],
  },
  {
    term: "Place of Service (POS)",
    def: "2-digit code on the claim showing where service was rendered. POS 11 = office, POS 10 = patient's home (telehealth), POS 02 = telehealth other location, POS 12 = home (in-person).",
    scenarios: ["scenario-3", "scenario-5"],
  },
  {
    term: "EVV (Electronic Visit Verification)",
    def: "Required for Ohio waiver nursing (T1001-T1003) and personal care. GPS-stamped check-in/out logged via Sandata or aggregator. Missing EVV = automatic MITS rejection.",
    scenarios: ["scenario-1"],
  },
  {
    term: "PDGM (Patient-Driven Groupings Model)",
    def: "Medicare home health payment model. Pays a single bundled amount per 30-day episode based on case-mix; individual G0299/G0300 visits are NOT paid line-item.",
    scenarios: ["scenario-4"],
  },
  {
    term: "MITS",
    def: "Medicaid Information Technology System — Ohio's claim adjudication system for ODM fee-for-service and waiver claims (including DODD T-codes).",
    scenarios: ["scenario-1"],
  },
  {
    term: "PNM",
    def: "Provider Network Management — Ohio's centralized portal for Medicaid enrollment, revalidation, and credentialing. Replaced the legacy MITS provider portal.",
    scenarios: [],
  },
  {
    term: "OhioRISE",
    def: "Aetna Better Health-administered specialty MCO for behavioral-health-intensive Medicaid kids. Requires separate credentialing from the standard Medicaid MCOs.",
    scenarios: ["scenario-2"],
  },
  {
    term: "ISP (Individual Service Plan)",
    def: "DODD-required care plan that authorizes specific waiver services and unit counts. Billing more units than the ISP authorizes triggers denial and county board review.",
    scenarios: ["scenario-1"],
  },
  {
    term: "8-Minute Rule",
    def: "CMS rule for time-based 15-minute units (e.g. T1002): bill an additional unit only if you spent ≥8 minutes into it. A 22-min visit = 1 unit, a 23-min visit = 2 units.",
    scenarios: ["scenario-1"],
  },
  {
    term: "F2F Encounter",
    def: "Face-to-Face physician encounter required by Medicare for home health certification — must occur within 90 days before or 30 days after Start of Care.",
    scenarios: ["scenario-4"],
  },
  {
    term: "Timely Filing",
    def: "The window after date of service in which a claim must be submitted. Varies by payer: CareSource/Molina 365 days, Buckeye 180 days, UHC 90 days, Medicare 1 year.",
    scenarios: [],
  },
];

export const BILLING_SCENARIO_LABELS: Record<string, string> = {
  "scenario-1": "Scenario 1 — RN visit",
  "scenario-2": "Scenario 2 — PMHNP",
  "scenario-3": "Scenario 3 — E&M 99214",
  "scenario-4": "Scenario 4 — Home Health",
  "scenario-5": "Scenario 5 — NP follow-up",
};
