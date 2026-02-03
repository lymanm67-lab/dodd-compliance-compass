import { 
  Building2, 
  Home, 
  Users, 
  Heart, 
  GraduationCap, 
  Car, 
  Sun,
  Wallet,
  LucideIcon
} from "lucide-react";

export interface ProviderQualification {
  id: string;
  type: string;
  name: string;
  icon: LucideIcon;
  color: string;
  education: {
    minimum: string;
    preferred: string;
    details: string[];
  };
  certifications: {
    required: string[];
    recommended: string[];
  };
  experience: {
    minimum: string;
    preferred: string;
    details: string[];
  };
  training: {
    initialHours: string;
    annualHours: string;
    requiredTopics: string[];
  };
  renewals: {
    frequency: string;
    items: string[];
    annualCEUs: string;
  };
  examples: string[];
  scenarios: {
    title: string;
    situation: string;
    question: string;
    options: { label: string; correct: boolean; explanation: string }[];
  }[];
  pitfalls: {
    title: string;
    description: string;
    prevention: string;
  }[];
  tools: {
    name: string;
    description: string;
    link?: string;
    internal?: boolean;
  }[];
}

export const PROVIDER_QUALIFICATIONS: ProviderQualification[] = [
  {
    id: "icf",
    type: "ICF/IID",
    name: "Intermediate Care Facility",
    icon: Building2,
    color: "text-green-500",
    education: {
      minimum: "Bachelor's Degree (Administrator)",
      preferred: "Master's in Healthcare Administration",
      details: [
        "Administrator must have bachelor's degree in human services, healthcare, or business",
        "QIDP requires bachelor's in human services field",
        "Nursing staff require RN/LPN licensure",
        "DSPs require high school diploma or GED"
      ]
    },
    certifications: {
      required: [
        "QIDP (Qualified Intellectual Disabilities Professional)",
        "Administrator licensure (LNHA or equivalent)",
        "CPR/First Aid (all staff)",
        "Medication Administration certification",
        "CMS certification"
      ],
      recommended: [
        "NADD certification (dual diagnosis)",
        "Behavior support specialist",
        "Wound care certification"
      ]
    },
    experience: {
      minimum: "3-5 years in DD services",
      preferred: "5+ years with 2+ in management",
      details: [
        "Administrator: 3+ years healthcare management",
        "QIDP: 1+ year working with individuals with DD",
        "Strong regulatory compliance background preferred"
      ]
    },
    training: {
      initialHours: "80+ hours",
      annualHours: "40+ hours",
      requiredTopics: [
        "ICF/IID regulations and compliance",
        "Active Treatment requirements",
        "Rights and dignity training",
        "Medication administration",
        "Behavior support and intervention",
        "Documentation standards",
        "Emergency procedures",
        "Infection control"
      ]
    },
    renewals: {
      frequency: "Annual",
      items: [
        "CMS certification renewal",
        "DODD ICF certification",
        "Fire marshal inspection",
        "Health department inspection",
        "All staff background checks",
        "Nursing license renewals",
        "QIDP continuing education"
      ],
      annualCEUs: "40 hours minimum"
    },
    examples: [
      "Former nursing home administrator who transitioned to DD services",
      "QIDP with 10 years experience who partnered with an RN to open their own facility",
      "Healthcare executive who acquired an existing ICF and modernized operations"
    ],
    scenarios: [
      {
        title: "Staffing Crisis During Survey",
        situation: "DODD arrives for your annual survey, but two nurses called off sick. You're below required staffing ratios.",
        question: "What should you do?",
        options: [
          { label: "Hide the shortage and hope they don't notice", correct: false, explanation: "Never conceal compliance issues. This could result in immediate jeopardy findings." },
          { label: "Immediately disclose and show your contingency plan in action", correct: true, explanation: "Transparency is key. Surveyors appreciate honesty and seeing your crisis management protocols." },
          { label: "Ask surveyors to come back another day", correct: false, explanation: "You cannot reschedule unannounced surveys." }
        ]
      }
    ],
    pitfalls: [
      {
        title: "Underestimating 24/7 Nursing Costs",
        description: "New operators often budget for minimum staffing without accounting for sick time and turnover.",
        prevention: "Budget for 120-130% of minimum required nursing hours."
      },
      {
        title: "Active Treatment Compliance Gaps",
        description: "ICFs require continuous active treatment programming, not just custodial care.",
        prevention: "Hire experienced QIDP staff and implement robust ISP tracking systems."
      }
    ],
    tools: [
      { name: "ICF Startup Checklist", description: "Comprehensive checklist for ICF certification", internal: true },
      { name: "Active Treatment Planning Template", description: "ISP and active treatment documentation", internal: true }
    ]
  },
  {
    id: "group-home",
    type: "Group Home",
    name: "DODD Waiver Group Home",
    icon: Home,
    color: "text-blue-500",
    education: {
      minimum: "High School Diploma/GED (DSPs)",
      preferred: "Bachelor's Degree (Administrator)",
      details: [
        "DSPs require high school diploma or GED",
        "Manager/Administrator preferably has associate's or bachelor's degree",
        "No specific degree required for ownership"
      ]
    },
    certifications: {
      required: [
        "DODD Provider Certification",
        "Residential Services Endorsement",
        "CPR/First Aid (all staff)",
        "Medication Administration (delegated nursing)",
        "First responder training"
      ],
      recommended: [
        "DSP certification (NADSP)",
        "Behavior support training",
        "Trauma-informed care certification"
      ]
    },
    experience: {
      minimum: "1-2 years in DD services",
      preferred: "3+ years with supervisory experience",
      details: [
        "Prior DSP experience highly valuable",
        "Management experience in any field helpful",
        "Understanding of ISP process important"
      ]
    },
    training: {
      initialHours: "40+ hours",
      annualHours: "24+ hours",
      requiredTopics: [
        "Rights and dignity",
        "Abuse prevention and reporting",
        "MUI reporting procedures",
        "Medication administration",
        "First Aid/CPR",
        "Fire safety and evacuation",
        "Person-centered practices"
      ]
    },
    renewals: {
      frequency: "Annual",
      items: [
        "DODD provider certification",
        "Fire inspection",
        "All staff background checks",
        "CPR/First Aid (every 2 years)",
        "Medication administration competency"
      ],
      annualCEUs: "24 hours minimum"
    },
    examples: [
      "Former DSP who saved money over 5 years while learning the business side",
      "Married couple who converted their large home to serve 4 individuals",
      "Social worker who partnered with an experienced operator"
    ],
    scenarios: [
      {
        title: "Individual Wants to Move Out",
        situation: "A resident tells you they want to move to their own apartment. You're worried about losing revenue.",
        question: "What's the appropriate response?",
        options: [
          { label: "Discourage them by emphasizing challenges", correct: false, explanation: "This violates person-centered principles." },
          { label: "Support their goal by connecting them with SSA", correct: true, explanation: "Person-centered care means supporting individual goals." },
          { label: "Tell them they're not ready", correct: false, explanation: "You don't get to decide readiness." }
        ]
      }
    ],
    pitfalls: [
      {
        title: "Relying on One Staff Member",
        description: "Over-dependence on a single reliable DSP creates vulnerability.",
        prevention: "Cross-train all staff and maintain a PRN pool."
      },
      {
        title: "Documentation Backlogs",
        description: "Falling behind on daily notes is a top citation.",
        prevention: "Require same-day documentation and audit weekly."
      }
    ],
    tools: [
      { name: "Group Home Startup Checklist", description: "Complete checklist for launching", internal: true },
      { name: "Staff Schedule Template", description: "Weekly scheduling with ratio tracking", internal: true }
    ]
  },
  {
    id: "shared-living",
    type: "Shared Living",
    name: "Shared Living",
    icon: Home,
    color: "text-orange-500",
    education: {
      minimum: "High School Diploma/GED",
      preferred: "Some college or healthcare training",
      details: [
        "No formal degree required",
        "Life experience often valued over education",
        "Parenting experience often relevant"
      ]
    },
    certifications: {
      required: [
        "Shared Living Provider certification (County Board)",
        "CPR/First Aid",
        "Medication Administration (if applicable)",
        "Background check (all household members)",
        "Home safety inspection passed"
      ],
      recommended: [
        "First responder training",
        "Behavior support training",
        "Trauma-informed care basics"
      ]
    },
    experience: {
      minimum: "1+ year caregiving experience",
      preferred: "3+ years in DD or healthcare",
      details: [
        "Personal caregiving experience counts",
        "Professional DSP experience helpful",
        "Family caregiving experience valued"
      ]
    },
    training: {
      initialHours: "20-30 hours",
      annualHours: "16+ hours",
      requiredTopics: [
        "Rights and dignity",
        "Medication administration (if needed)",
        "First Aid/CPR",
        "Emergency procedures",
        "Person-centered planning",
        "MUI awareness and reporting"
      ]
    },
    renewals: {
      frequency: "Annual",
      items: [
        "County Board recertification",
        "Home inspection",
        "Background check updates",
        "CPR/First Aid renewal",
        "Training hour documentation"
      ],
      annualCEUs: "16 hours minimum"
    },
    examples: [
      "Retired couple who welcomed an adult with Down syndrome",
      "Single woman who connected through her church community",
      "Former DSP who wanted a more personal caregiving relationship"
    ],
    scenarios: [
      {
        title: "Respite Burnout",
        situation: "You haven't had a break in 6 months and you're feeling exhausted.",
        question: "What should you do?",
        options: [
          { label: "Push through—you made a commitment", correct: false, explanation: "Burnout leads to poor care." },
          { label: "Contact your SSA to develop a respite plan", correct: true, explanation: "Respite is essential for sustainability." },
          { label: "Tell the individual they need to move", correct: false, explanation: "This is a last resort." }
        ]
      }
    ],
    pitfalls: [
      {
        title: "Inadequate Respite Planning",
        description: "Providers burn out without regular breaks.",
        prevention: "Build respite into the budget from day one."
      },
      {
        title: "Blurred Financial Boundaries",
        description: "Mixing the individual's money with household expenses.",
        prevention: "Keep separate accounts and document all expenses."
      }
    ],
    tools: [
      { name: "Shared Living Application Guide", description: "Step-by-step certification", internal: true },
      { name: "Respite Planning Template", description: "Monthly respite scheduling", internal: true }
    ]
  },
  {
    id: "independent",
    type: "Independent Provider",
    name: "Independent/Solo Provider",
    icon: Users,
    color: "text-purple-500",
    education: {
      minimum: "High School Diploma/GED",
      preferred: "Some college or healthcare training",
      details: [
        "No degree required",
        "Life experience valued",
        "Healthcare coursework helpful"
      ]
    },
    certifications: {
      required: [
        "DODD Independent Provider certification",
        "CPR/First Aid",
        "Background check cleared",
        "Medication Administration (for some services)"
      ],
      recommended: [
        "DSP certification (NADSP)",
        "Specialized training for served populations",
        "QuickBooks or billing software training"
      ]
    },
    experience: {
      minimum: "None formally required",
      preferred: "1-2 years as DSP or caregiver",
      details: [
        "Prior DSP experience highly beneficial",
        "Personal caregiving experience counts",
        "Self-employment experience valuable"
      ]
    },
    training: {
      initialHours: "16-24 hours",
      annualHours: "12+ hours",
      requiredTopics: [
        "Rights and dignity",
        "First Aid/CPR",
        "Service documentation",
        "MUI awareness",
        "Professional boundaries",
        "Person-centered practices"
      ]
    },
    renewals: {
      frequency: "Biennial (every 2 years)",
      items: [
        "Provider certification renewal",
        "Background check (every 5 years)",
        "CPR/First Aid (every 2 years)",
        "Training hour documentation",
        "Insurance renewal"
      ],
      annualCEUs: "12 hours minimum"
    },
    examples: [
      "DSP who wanted more flexibility and control",
      "Stay-at-home parent re-entering workforce",
      "Retiree supplementing income while making a difference"
    ],
    scenarios: [
      {
        title: "Payment Delays",
        situation: "It's been 60 days since billing and you haven't been paid.",
        question: "What's your best approach?",
        options: [
          { label: "Stop providing services until paid", correct: false, explanation: "Abandoning individuals isn't the answer." },
          { label: "Contact billing entity while maintaining reserves", correct: true, explanation: "This is why cash reserves are essential." },
          { label: "Complain on social media", correct: false, explanation: "Unprofessional and won't help." }
        ]
      }
    ],
    pitfalls: [
      {
        title: "No Business Separation",
        description: "Operating without an LLC or separate business account.",
        prevention: "Form an LLC ($99 in Ohio) and open a business bank account."
      },
      {
        title: "Tax Surprises",
        description: "Self-employment taxes catch many new providers off guard.",
        prevention: "Set aside 25-30% of income for taxes."
      }
    ],
    tools: [
      { name: "Independent Provider Startup Kit", description: "Complete guide to going independent", internal: true },
      { name: "Mileage and Expense Tracker", description: "Tax-ready expense documentation", internal: true }
    ]
  },
  {
    id: "agency-nonmed",
    type: "Agency Provider",
    name: "Home Care Agency (Non-Medical)",
    icon: Heart,
    color: "text-pink-500",
    education: {
      minimum: "High School Diploma/GED (DSPs)",
      preferred: "Bachelor's Degree (Owner/Director)",
      details: [
        "DSPs require high school diploma",
        "Management benefits from business or healthcare degree",
        "No specific owner education requirement"
      ]
    },
    certifications: {
      required: [
        "DODD Agency Provider certification",
        "NPI Number",
        "Medicaid enrollment",
        "EVV-compliant system",
        "Workers compensation insurance"
      ],
      recommended: [
        "ACHC or CHAP accreditation",
        "PHI training",
        "Management certification"
      ]
    },
    experience: {
      minimum: "2+ years in DD or home care",
      preferred: "5+ years with supervisory experience",
      details: [
        "DSP or caregiving experience essential",
        "Supervisory experience highly valuable",
        "Understanding of billing and compliance critical"
      ]
    },
    training: {
      initialHours: "40+ hours (staff)",
      annualHours: "24+ hours",
      requiredTopics: [
        "EVV compliance and documentation",
        "Person-centered service delivery",
        "Rights and dignity",
        "MUI reporting",
        "Medication administration",
        "Professional boundaries"
      ]
    },
    renewals: {
      frequency: "Annual",
      items: [
        "DODD provider certification",
        "Medicaid enrollment updates",
        "All staff background checks",
        "Insurance renewals",
        "Workers comp audit",
        "EVV system certification"
      ],
      annualCEUs: "24 hours minimum"
    },
    examples: [
      "Experienced home care manager who branched out",
      "Nurse who saw the need for better non-medical care",
      "Former county board employee who understood the system"
    ],
    scenarios: [
      {
        title: "EVV System Failure",
        situation: "Your EVV system is down and staff are clocking in for shifts.",
        question: "What do you do?",
        options: [
          { label: "Tell staff to go home", correct: false, explanation: "Individuals still need services." },
          { label: "Implement backup paper documentation process", correct: true, explanation: "This is why you need backup processes." },
          { label: "Have staff clock in retroactively", correct: false, explanation: "Falsifying EVV records is fraud." }
        ]
      }
    ],
    pitfalls: [
      {
        title: "EVV Compliance Failures",
        description: "Improper clock-in/out documentation leads to denials.",
        prevention: "Train staff thoroughly on EVV and audit daily."
      },
      {
        title: "Staff Classification Errors",
        description: "Misclassifying employees as 1099 contractors.",
        prevention: "DSPs are almost always W-2 employees."
      }
    ],
    tools: [
      { name: "Agency Startup Checklist", description: "Complete certification process guide", internal: true },
      { name: "EVV Compliance Audit Tool", description: "Weekly EVV verification checklist", internal: true }
    ]
  },
  {
    id: "youth-housing",
    type: "Youth Housing",
    name: "Youth Housing Services",
    icon: GraduationCap,
    color: "text-teal-500",
    education: {
      minimum: "Bachelor's Degree",
      preferred: "Master's in Social Work or Counseling",
      details: [
        "Bachelor's required for program directors",
        "Social work or psychology degrees preferred",
        "DSPs may have high school diploma"
      ]
    },
    certifications: {
      required: [
        "DODD Youth Services certification",
        "PCSA/County Board agreements",
        "Trauma-informed care certification",
        "Background checks (all staff)",
        "Independent living skills curriculum approval"
      ],
      recommended: [
        "Licensed Social Worker (LSW/LISW)",
        "Youth Mental Health First Aid",
        "Motivational Interviewing certification"
      ]
    },
    experience: {
      minimum: "2-3 years working with youth",
      preferred: "5+ years in child welfare",
      details: [
        "Experience with aging-out youth essential",
        "Foster care system knowledge valuable",
        "Trauma-informed background critical"
      ]
    },
    training: {
      initialHours: "60+ hours",
      annualHours: "40+ hours",
      requiredTopics: [
        "Trauma-informed care practices",
        "Youth development and brain science",
        "Independent living skills instruction",
        "Crisis de-escalation",
        "Suicide prevention",
        "Human trafficking awareness",
        "Mandatory reporting requirements"
      ]
    },
    renewals: {
      frequency: "Annual",
      items: [
        "DODD certification renewal",
        "PCSA contract renewals",
        "All staff background checks",
        "Trauma training updates",
        "Fire and safety inspections"
      ],
      annualCEUs: "40 hours minimum"
    },
    examples: [
      "Former foster parent who wanted to help youth aging out",
      "Social worker who saw the gap in transitional housing",
      "Retired educator focused on independent living skills"
    ],
    scenarios: [
      {
        title: "Youth Crisis at 2 AM",
        situation: "A youth calls threatening self-harm after drinking.",
        question: "What's your immediate response?",
        options: [
          { label: "Tell them to call a crisis hotline", correct: false, explanation: "This youth needs immediate support." },
          { label: "Stay on phone, assess safety, follow crisis protocol", correct: true, explanation: "Youth crises require immediate, trauma-informed response." },
          { label: "Lecture them about drinking", correct: false, explanation: "Moralizing in crisis is dangerous." }
        ]
      }
    ],
    pitfalls: [
      {
        title: "Inadequate Crisis Coverage",
        description: "Youth crises don't follow business hours.",
        prevention: "Establish on-call rotation with clear crisis protocols."
      },
      {
        title: "Staff Vicarious Trauma",
        description: "Working with traumatized youth takes a toll.",
        prevention: "Provide clinical supervision and staff wellness support."
      }
    ],
    tools: [
      { name: "Youth Housing Startup Guide", description: "Certification and PCSA agreement guide", internal: true },
      { name: "Crisis Protocol Template", description: "24/7 crisis response procedures", internal: true }
    ]
  },
  {
    id: "home-health",
    type: "Home Health",
    name: "Home Health & Home Care",
    icon: Heart,
    color: "text-red-500",
    education: {
      minimum: "RN/LPN (Clinical Staff)",
      preferred: "BSN or MSN (Director of Nursing)",
      details: [
        "Administrator may have bachelor's in healthcare admin",
        "Clinical director must be RN",
        "Home health aides require training certification"
      ]
    },
    certifications: {
      required: [
        "ODH Home Health Agency license",
        "Medicare/Medicaid certification",
        "MCO credentialing (Buckeye, Molina, etc.)",
        "NPI number",
        "CAQH registration",
        "EVV-compliant system"
      ],
      recommended: [
        "ACHC or CHAP accreditation",
        "OASIS-trained staff",
        "Wound care certification"
      ]
    },
    experience: {
      minimum: "Clinical experience for licensed staff",
      preferred: "5+ years home health experience",
      details: [
        "DON requires 2+ years clinical experience",
        "Understanding of Medicare/Medicaid billing essential",
        "Home health-specific experience highly valued"
      ]
    },
    training: {
      initialHours: "Per license requirements",
      annualHours: "Per license CEU requirements",
      requiredTopics: [
        "Clinical skills per discipline",
        "Documentation and OASIS",
        "Medicare conditions of participation",
        "Infection control",
        "Emergency procedures",
        "Patient rights"
      ]
    },
    renewals: {
      frequency: "Per license (typically annual)",
      items: [
        "ODH license renewal",
        "Medicare recertification",
        "All professional license renewals",
        "MCO recredentialing (every 2-3 years)",
        "CAQH attestation (quarterly)"
      ],
      annualCEUs: "Per professional license"
    },
    examples: [
      "Experienced RN who managed a hospital's discharge planning",
      "Former home health agency director who started their own company",
      "Physical therapist who expanded into full home health services"
    ],
    scenarios: [
      {
        title: "MCO Authorization Denial",
        situation: "A patient needs continued nursing visits but the MCO denied authorization.",
        question: "What's your next step?",
        options: [
          { label: "Stop services immediately", correct: false, explanation: "You have appeal rights." },
          { label: "File a timely appeal with clinical documentation", correct: true, explanation: "Appeal denials with strong clinical justification." },
          { label: "Bill the patient directly", correct: false, explanation: "This may violate your provider agreement." }
        ]
      }
    ],
    pitfalls: [
      {
        title: "Multi-Payer Billing Complexity",
        description: "Managing Medicare, Medicaid, and multiple MCOs is challenging.",
        prevention: "Invest in billing software or outsource complex billing."
      },
      {
        title: "Credentialing Delays",
        description: "MCO credentialing can take 90-120 days.",
        prevention: "Start credentialing immediately and have capital to survive the wait."
      }
    ],
    tools: [
      { name: "Home Health Startup Checklist", description: "ODH licensing and MCO credentialing", internal: true },
      { name: "MCO Contract Comparison", description: "Rate and requirement comparison by payer", internal: true }
    ]
  },
  {
    id: "medical-transportation",
    type: "Med Transport",
    name: "Medical Transportation (NEMT)",
    icon: Car,
    color: "text-amber-500",
    education: {
      minimum: "High School Diploma/GED",
      preferred: "Some college or business training",
      details: [
        "Drivers require valid license and clean record",
        "CDL may be required for larger vehicles",
        "Business management basics helpful"
      ]
    },
    certifications: {
      required: [
        "PUCO for-hire vehicle certification",
        "Commercial auto insurance ($1M+ recommended)",
        "Vehicle safety inspections",
        "Driver BCI/FBI background checks",
        "CPR/First Aid (all drivers)",
        "Broker credentialing (ModivCare, MTM, LogistiCare)"
      ],
      recommended: [
        "Wheelchair securement certification",
        "Defensive driving course",
        "Medical emergency awareness"
      ]
    },
    experience: {
      minimum: "1+ year professional driving",
      preferred: "3+ years in transportation or healthcare",
      details: [
        "Clean driving record essential",
        "Patient transport experience valuable",
        "Fleet management experience beneficial"
      ]
    },
    training: {
      initialHours: "20-30 hours",
      annualHours: "8+ hours",
      requiredTopics: [
        "Wheelchair securement and lift operation",
        "Patient assistance and sensitivity",
        "Defensive driving",
        "Emergency procedures",
        "HIPAA basics",
        "Vehicle safety inspection"
      ]
    },
    renewals: {
      frequency: "Annual",
      items: [
        "PUCO certification renewal",
        "Vehicle inspections",
        "Insurance renewals",
        "Driver background check updates",
        "Broker recredentialing"
      ],
      annualCEUs: "8 hours safety training"
    },
    examples: [
      "Former taxi driver who saw the need for medical-focused transport",
      "Healthcare worker who started with one accessible van",
      "Retired bus driver who specialized in dialysis transport"
    ],
    scenarios: [
      {
        title: "Vehicle Breakdown with Patient",
        situation: "Your van breaks down with a dialysis patient who will miss treatment.",
        question: "What do you do?",
        options: [
          { label: "Wait for the tow truck", correct: false, explanation: "Missing dialysis can be life-threatening." },
          { label: "Call backup vehicle or another NEMT provider", correct: true, explanation: "Having backup plans is essential." },
          { label: "Call 911", correct: false, explanation: "Not appropriate for non-emergency." }
        ]
      }
    ],
    pitfalls: [
      {
        title: "Inadequate Insurance Coverage",
        description: "Commercial auto insurance for patient transport is expensive but essential.",
        prevention: "Budget 15-20% of revenue for insurance."
      },
      {
        title: "Single Broker Dependency",
        description: "Relying on one broker for all trips is risky.",
        prevention: "Credential with multiple brokers."
      }
    ],
    tools: [
      { name: "NEMT Startup Checklist", description: "PUCO and broker credentialing", internal: true },
      { name: "Vehicle Inspection Log", description: "Daily pre-trip inspection form", internal: true }
    ]
  },
  {
    id: "adult-day",
    type: "Adult Day",
    name: "Adult Day Services",
    icon: Sun,
    color: "text-yellow-500",
    education: {
      minimum: "High School Diploma (DSPs)",
      preferred: "Bachelor's Degree (Program Director)",
      details: [
        "Program director often requires degree in human services",
        "Activity directors benefit from therapeutic recreation training",
        "DSPs require high school diploma"
      ]
    },
    certifications: {
      required: [
        "DODD Adult Day Services certification",
        "Licensed facility (fire, safety, ADA)",
        "Program director DODD training",
        "CPR/First Aid (all staff)",
        "Food handler's permit (if serving meals)"
      ],
      recommended: [
        "Certified Therapeutic Recreation Specialist",
        "Activity professional certification",
        "Dementia care certification"
      ]
    },
    experience: {
      minimum: "2+ years in DD or adult services",
      preferred: "5+ years with program management",
      details: [
        "Day program experience highly valuable",
        "Activity programming background important",
        "Supervisory experience essential for director"
      ]
    },
    training: {
      initialHours: "40+ hours",
      annualHours: "20+ hours",
      requiredTopics: [
        "Rights and dignity",
        "Person-centered programming",
        "Activity planning and documentation",
        "Safety and emergency procedures",
        "First Aid/CPR",
        "Behavior support",
        "Community integration"
      ]
    },
    renewals: {
      frequency: "Annual",
      items: [
        "DODD certification renewal",
        "Fire marshal inspection",
        "Health department inspection",
        "All staff background checks",
        "Food service permit renewal"
      ],
      annualCEUs: "20 hours minimum"
    },
    examples: [
      "Activity director who saw the need for better programming",
      "Special education teacher who transitioned to adult services",
      "Family member who wanted meaningful day options"
    ],
    scenarios: [
      {
        title: "Aggressive Behavior During Program",
        situation: "A participant becomes physically aggressive toward another.",
        question: "What's your immediate response?",
        options: [
          { label: "Restrain the aggressive individual", correct: false, explanation: "Restraint should be last resort." },
          { label: "Ensure safety, de-escalate, document, notify", correct: true, explanation: "Safety first, then de-escalation, documentation, communication." },
          { label: "Call family immediately", correct: false, explanation: "Handle immediate crisis first." }
        ]
      }
    ],
    pitfalls: [
      {
        title: "Facility Compliance Issues",
        description: "Fire safety, ADA compliance, and health requirements are strict.",
        prevention: "Budget for facility compliance and build relationships with inspectors."
      },
      {
        title: "Employment First Pressure",
        description: "DODD's Employment First policy prioritizes jobs over day programs.",
        prevention: "Integrate pre-vocational training and celebrate community employment transitions."
      }
    ],
    tools: [
      { name: "Adult Day Startup Checklist", description: "Facility and certification requirements", internal: true },
      { name: "Activity Planning Template", description: "Weekly programming schedule tool", internal: true }
    ]
  },
  {
    id: "money-manager",
    type: "Money Manager",
    name: "Money Manager Services",
    icon: Wallet,
    color: "text-emerald-500",
    education: {
      minimum: "High School Diploma/GED",
      preferred: "Associate's or Bachelor's in Finance/Accounting",
      details: [
        "No specific degree required",
        "Financial literacy essential",
        "Accounting or bookkeeping training helpful",
        "Understanding of SSA programs important"
      ]
    },
    certifications: {
      required: [
        "Social Security Representative Payee certification",
        "Surety bond (amount varies by volume)",
        "Background check cleared",
        "Financial institution accounts",
        "Liability insurance"
      ],
      recommended: [
        "Certified Financial Planner basics",
        "ABLE account administrator training",
        "Fiduciary certification",
        "QuickBooks proficiency"
      ]
    },
    experience: {
      minimum: "Financial management experience",
      preferred: "2+ years managing others' finances",
      details: [
        "Personal or professional financial management experience",
        "Understanding of benefits and entitlements",
        "Customer service experience helpful",
        "Detail-oriented nature essential"
      ]
    },
    training: {
      initialHours: "20+ hours",
      annualHours: "8-12 hours",
      requiredTopics: [
        "SSA Representative Payee requirements",
        "ABLE account management",
        "Benefits coordination",
        "Record keeping and reporting",
        "Fraud prevention",
        "Client rights and consent",
        "Fiduciary responsibilities"
      ]
    },
    renewals: {
      frequency: "Annual",
      items: [
        "SSA Representative Payee accounting forms",
        "Bond renewal",
        "Insurance renewal",
        "Background check updates",
        "SSA compliance review"
      ],
      annualCEUs: "8 hours minimum"
    },
    examples: [
      "Bookkeeper who saw the need for financial support services",
      "Former bank employee who specialized in helping people with disabilities",
      "Accountant who added representative payee services",
      "Social worker who expanded into financial management"
    ],
    scenarios: [
      {
        title: "Family Disputes Spending",
        situation: "A family member claims you mismanaged funds by paying for a vacation the client wanted.",
        question: "How do you respond?",
        options: [
          { label: "Apologize and refund the vacation costs", correct: false, explanation: "If the expense was appropriate, don't cave to pressure." },
          { label: "Explain fiduciary role and offer budget discussions", correct: true, explanation: "Transparent communication while maintaining responsibility to the client." },
          { label: "Tell them to mind their own business", correct: false, explanation: "This is unprofessional and damages relationships." }
        ]
      },
      {
        title: "Client Requests Inappropriate Purchase",
        situation: "A client asks you to use their SSI funds for lottery tickets and alcohol.",
        question: "What do you do?",
        options: [
          { label: "Do it—it's their money", correct: false, explanation: "As representative payee, you must ensure funds meet basic needs first." },
          { label: "Explain why these aren't allowable and discuss alternatives", correct: true, explanation: "Education and redirection while respecting autonomy." },
          { label: "Report them to SSA", correct: false, explanation: "This overreaction damages trust." }
        ]
      }
    ],
    pitfalls: [
      {
        title: "Commingling Client Funds",
        description: "Mixing client funds with personal or business accounts is the #1 violation.",
        prevention: "Maintain separate accounts for each client. Never mix funds."
      },
      {
        title: "Missing SSA Reporting Deadlines",
        description: "Annual Representative Payee accounting forms have strict deadlines.",
        prevention: "Set calendar reminders 60 days before deadlines."
      },
      {
        title: "Inadequate Bonding",
        description: "Bond requirements increase with client volume.",
        prevention: "Review bond coverage annually and increase as you add clients."
      },
      {
        title: "Poor Record Keeping",
        description: "Every penny must be documented. SSA audits are thorough.",
        prevention: "Use accounting software, keep all receipts, reconcile monthly."
      }
    ],
    tools: [
      { name: "Representative Payee Application Guide", description: "SSA certification process", internal: true },
      { name: "Client Budget Template", description: "Monthly spending plan worksheet", internal: true },
      { name: "SSA Accounting Form Guide", description: "Annual reporting walkthrough", internal: true },
      { name: "ABLE Account Setup Guide", description: "STABLE Ohio account management", internal: true }
    ]
  }
];

export const getProviderById = (id: string): ProviderQualification | undefined => {
  return PROVIDER_QUALIFICATIONS.find(p => p.id === id);
};

export const getProviderColor = (id: string): string => {
  const provider = getProviderById(id);
  return provider?.color || "text-primary";
};
