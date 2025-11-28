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
}

export interface RecommendationSet {
  domainId: string;
  forGreen: string;
  forYellow: string;
  forRed: string;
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
  // Structure questions
  {
    id: "s1",
    domainId: "structure",
    text: "Are all agency policies documented and accessible to staff?",
    hint: "Think about your policy manual and how staff access it.",
  },
  {
    id: "s2",
    domainId: "structure",
    text: "Do you have a formal organizational chart that reflects current roles?",
    hint: "Consider if your org chart matches who actually does what.",
  },
  {
    id: "s3",
    domainId: "structure",
    text: "Are job descriptions current and aligned with actual duties?",
    hint: "When were job descriptions last reviewed?",
  },

  // Compliance questions
  {
    id: "c1",
    domainId: "compliance",
    text: "Are all required certifications current and properly filed?",
    hint: "Think CPR, First Aid, DODD trainings, etc.",
  },
  {
    id: "c2",
    domainId: "compliance",
    text: "Do you have a system to track certification expiration dates?",
    hint: "How do you know when renewals are due?",
  },
  {
    id: "c3",
    domainId: "compliance",
    text: "Are incident reports filed within required timeframes?",
    hint: "Consider your MUI reporting process.",
  },

  // Accountability questions
  {
    id: "a1",
    domainId: "accountability",
    text: "Do all staff have documented annual performance reviews?",
    hint: "When was the last review cycle completed?",
  },
  {
    id: "a2",
    domainId: "accountability",
    text: "Is supervision documented for all direct support professionals?",
    hint: "Think about supervision logs and meeting notes.",
  },
  {
    id: "a3",
    domainId: "accountability",
    text: "Are training completions tracked and easily reportable?",
    hint: "Could you produce a training report today?",
  },

  // Leadership questions
  {
    id: "l1",
    domainId: "leadership",
    text: "Do you have a documented succession plan for key positions?",
    hint: "What happens if a director leaves unexpectedly?",
  },
  {
    id: "l2",
    domainId: "leadership",
    text: "Are leadership development opportunities provided to emerging leaders?",
    hint: "Think mentoring, training, growth paths.",
  },
  {
    id: "l3",
    domainId: "leadership",
    text: "Is there a clear vision statement that staff can articulate?",
    hint: "Ask three staff members - would they give similar answers?",
  },

  // Excellence questions
  {
    id: "e1",
    domainId: "excellence",
    text: "Do you track and review individual outcomes regularly?",
    hint: "How do you measure if individuals are meeting their goals?",
  },
  {
    id: "e2",
    domainId: "excellence",
    text: "Is there a quality improvement process in place?",
    hint: "Think about how you identify and address service gaps.",
  },
  {
    id: "e3",
    domainId: "excellence",
    text: "Do you gather and act on feedback from individuals served?",
    hint: "Surveys, meetings, satisfaction measures, etc.",
  },
];

export const recommendations: RecommendationSet[] = [
  {
    domainId: "structure",
    forGreen: "Your organizational structure is solid. The SCALE Effect Blueprint can help you leverage this foundation to scale your impact while maintaining compliance.",
    forYellow: "Your structure needs some attention. Focused Driven Compliance Advisors can help you build a policy framework that survives any audit.",
    forRed: "Structural gaps put your agency at risk. Let's schedule a Structure Assessment to identify critical documentation needs before your next survey.",
  },
  {
    domainId: "compliance",
    forGreen: "Your compliance systems are working well. Consider the SCALE Effect Blueprint to optimize your processes and reduce administrative burden.",
    forYellow: "Some compliance gaps need addressing. Our Compliance Audit Prep service can help you close these gaps before surveyors find them.",
    forRed: "Significant compliance risks detected. Contact Focused Driven Compliance Advisors immediately for a comprehensive compliance remediation plan.",
  },
  {
    domainId: "accountability",
    forGreen: "Strong accountability systems in place. The 5 Persona Types Architecture Assessment can help your leaders maximize team performance.",
    forYellow: "Accountability documentation needs improvement. Our HR Compliance Package includes templates and systems to track staff performance.",
    forRed: "Critical accountability gaps found. This is often cited in surveys. Let us help you build supervision and performance systems that work.",
  },
  {
    domainId: "leadership",
    forGreen: "Your leadership pipeline is healthy. Take the 5 Persona Types Architecture Assessment to further develop your leadership team's strengths.",
    forYellow: "Leadership development opportunities exist. The SCALE Effect Blueprint includes leadership frameworks tailored for DODD agencies.",
    forRed: "Leadership infrastructure needs attention. Succession planning protects your agency. Let's talk about building your leadership bench.",
  },
  {
    domainId: "excellence",
    forGreen: "You're delivering excellent outcomes. The SCALE Effect Blueprint can help you document and replicate your success across all programs.",
    forYellow: "Quality improvement systems need strengthening. Our Excellence Framework helps you measure what matters and improve continuously.",
    forRed: "Service quality metrics need immediate attention. Individual outcomes drive everything. Let us help you build person-centered excellence systems.",
  },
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
