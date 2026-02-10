import { Landmark, Building, Users, HandCoins, Car, Home, Heart, Wallet, Briefcase, School, Sun } from "lucide-react";
import type { ProviderTypeId, ServiceProviderTypeId } from "./providerTypes";

export interface FundingOption {
  name: string;
  icon: React.ElementType;
  description: string;
  pros: string[];
  cons: string[];
  typicalAmount: string;
  timeline: string;
  requirements: string[];
  bestFor: string;
}

export interface FundingScenario {
  title: string;
  situation: string;
  approach: string;
  outcome: string;
  lessons: string[];
  fundingMix: { source: string; amount: number; percentage: number }[];
}

export interface FundingPitfall {
  title: string;
  description: string;
  severity: "critical" | "high" | "medium";
  avoidance: string;
}

// Base funding options available to all provider types
const baseFundingOptions: FundingOption[] = [
  {
    name: "SBA Microloans",
    icon: Landmark,
    description: "Small business loans through SBA-approved intermediaries, designed for new businesses",
    pros: [
      "Lower interest rates (8-13%)",
      "Longer repayment terms (up to 6 years)",
      "Technical assistance included",
      "Build business credit history"
    ],
    cons: [
      "Application process takes 30-90 days",
      "Requires business plan",
      "Personal guarantee required",
      "May need collateral"
    ],
    typicalAmount: "$5,000 - $50,000",
    timeline: "1-3 months",
    requirements: ["Business plan", "Personal credit 620+", "Collateral may be needed"],
    bestFor: "New owners with good credit wanting structured financing"
  },
  {
    name: "CDFI Loans",
    icon: Building,
    description: "Community Development Financial Institutions focus on underserved communities and new entrepreneurs",
    pros: [
      "More flexible credit requirements",
      "Mission-driven lenders",
      "Often provide business coaching",
      "May accept alternative credit history"
    ],
    cons: [
      "Higher rates than SBA (10-18%)",
      "Smaller loan amounts typically",
      "Geographic restrictions",
      "Limited availability"
    ],
    typicalAmount: "$2,500 - $100,000",
    timeline: "2-8 weeks",
    requirements: ["Business plan", "Personal credit 580+", "Community impact focus"],
    bestFor: "First-time entrepreneurs or those with limited credit history"
  },
  {
    name: "Friends & Family",
    icon: Users,
    description: "Private loans from personal network with flexible terms",
    pros: [
      "Flexible repayment terms",
      "Potentially lower/no interest",
      "Faster access to funds",
      "No credit check required"
    ],
    cons: [
      "Risk to personal relationships",
      "May create family tension",
      "Informal agreements cause disputes",
      "Limited amounts typically"
    ],
    typicalAmount: "$1,000 - $50,000",
    timeline: "Immediate - 2 weeks",
    requirements: ["Written agreement essential", "Clear repayment schedule", "Interest rate (even if 0%)"],
    bestFor: "Those with supportive network and willingness to formalize agreements"
  },
  {
    name: "Business Credit Cards",
    icon: HandCoins,
    description: "Revolving credit for short-term expenses and building business credit",
    pros: [
      "Quick approval process",
      "Builds business credit",
      "Rewards and cashback",
      "Flexible usage"
    ],
    cons: [
      "High interest rates (15-25%)",
      "Can lead to debt spiral",
      "Personal guarantee required",
      "Lower limits initially"
    ],
    typicalAmount: "$5,000 - $25,000",
    timeline: "1-2 weeks",
    requirements: ["Personal credit 670+", "Personal guarantee", "Business registration"],
    bestFor: "Short-term expenses with quick payoff plan"
  },
];

// Provider-specific additional funding options
const providerSpecificFundingOptions: Partial<Record<ProviderTypeId, FundingOption[]>> = {
  "icf": [
    {
      name: "Healthcare Facility Financing",
      icon: Building,
      description: "Specialized loans for licensed healthcare facilities with property as collateral",
      pros: [
        "Higher loan amounts ($500K+)",
        "Competitive rates for healthcare",
        "Long-term financing (10-25 years)",
        "Can include renovation costs"
      ],
      cons: [
        "Requires facility ownership",
        "Extensive documentation",
        "6+ month approval process",
        "Strict facility requirements"
      ],
      typicalAmount: "$250,000 - $2,000,000",
      timeline: "4-8 months",
      requirements: ["ODH license approval", "Facility appraisal", "DODD certification path", "Environmental assessment"],
      bestFor: "Established operators acquiring or building ICF facilities"
    },
    {
      name: "USDA Community Facilities Loan",
      icon: Landmark,
      description: "Federal loans for healthcare facilities in rural areas serving DD population",
      pros: [
        "Below-market interest rates",
        "Up to 40-year terms",
        "No down payment required",
        "Can fund construction"
      ],
      cons: [
        "Only for rural areas",
        "Lengthy application process",
        "Must serve public purpose",
        "Income restrictions apply"
      ],
      typicalAmount: "$100,000 - $5,000,000",
      timeline: "6-12 months",
      requirements: ["Rural location", "Community need documentation", "Feasibility study", "Environmental review"],
      bestFor: "ICF development in underserved rural Ohio counties"
    }
  ],
  "group-home": [
    {
      name: "Residential Property Loan",
      icon: Home,
      description: "Mortgage financing for group home properties with DODD certification",
      pros: [
        "Property serves as collateral",
        "Build equity over time",
        "Tax benefits available",
        "Stable monthly payments"
      ],
      cons: [
        "20-25% down payment typical",
        "Property must meet DODD specs",
        "Renovation costs add up",
        "Personal guarantee required"
      ],
      typicalAmount: "$150,000 - $400,000",
      timeline: "2-4 months",
      requirements: ["Property inspection", "DODD site approval", "Business plan", "Insurance commitment"],
      bestFor: "Providers ready to own their group home facility"
    },
    {
      name: "Ohio Housing Finance Agency (OHFA)",
      icon: Building,
      description: "State programs supporting affordable housing including group home development",
      pros: [
        "Below-market rates",
        "Down payment assistance",
        "Technical assistance included",
        "Gap financing available"
      ],
      cons: [
        "Competitive application",
        "Annual funding cycles",
        "Compliance requirements",
        "Income restrictions may apply"
      ],
      typicalAmount: "$50,000 - $500,000",
      timeline: "3-6 months",
      requirements: ["OHFA application", "Population served documentation", "Site control", "Financial projections"],
      bestFor: "Group home development serving low-income DD individuals"
    }
  ],
  "shared-living": [
    {
      name: "Home Modification Loan",
      icon: Home,
      description: "Financing for accessibility modifications to existing homes for shared living",
      pros: [
        "Lower amounts easier to obtain",
        "Quick approval process",
        "Can use personal residence",
        "Tax deductible modifications"
      ],
      cons: [
        "Limited to modifications",
        "Homeowner must qualify",
        "Requires contractor estimates",
        "May affect home value"
      ],
      typicalAmount: "$5,000 - $50,000",
      timeline: "2-4 weeks",
      requirements: ["Home ownership", "Contractor estimates", "DODD compliance plan", "Insurance coverage"],
      bestFor: "Caregivers converting their home for shared living certification"
    }
  ],
  "medical-transport": [
    {
      name: "Commercial Vehicle Financing",
      icon: Car,
      description: "Specialized loans for wheelchair-accessible vehicles and fleet development",
      pros: [
        "Vehicle serves as collateral",
        "Competitive auto rates (6-12%)",
        "Can finance modifications",
        "Build fleet over time"
      ],
      cons: [
        "Vehicles depreciate quickly",
        "Down payment required (10-20%)",
        "Insurance costs significant",
        "Maintenance obligations"
      ],
      typicalAmount: "$40,000 - $80,000 per vehicle",
      timeline: "1-3 weeks",
      requirements: ["Commercial auto insurance", "Driver certifications", "ODM enrollment", "Business registration"],
      bestFor: "NEMT providers building initial fleet of accessible vehicles"
    },
    {
      name: "Equipment Leasing",
      icon: Car,
      description: "Lease vehicles and equipment with lower upfront costs",
      pros: [
        "Lower initial investment",
        "Maintenance often included",
        "Upgrade vehicles regularly",
        "Preserve working capital"
      ],
      cons: [
        "No ownership at end",
        "Higher total cost long-term",
        "Mileage restrictions",
        "Early termination penalties"
      ],
      typicalAmount: "$800 - $2,000/month per vehicle",
      timeline: "1-2 weeks",
      requirements: ["Business credit", "Insurance requirements", "Usage projections", "Maintenance plan"],
      bestFor: "New NEMT operators wanting to preserve capital while building routes"
    }
  ],
  "adult-day": [
    {
      name: "Commercial Real Estate Loan",
      icon: Building,
      description: "Financing for adult day facility acquisition or lease improvements",
      pros: [
        "Build facility equity",
        "Lock in location costs",
        "Customize space for program",
        "Long-term stability"
      ],
      cons: [
        "Large upfront investment",
        "Location must meet ADA/fire codes",
        "Extensive build-out costs",
        "Long approval timeline"
      ],
      typicalAmount: "$200,000 - $750,000",
      timeline: "3-6 months",
      requirements: ["Site approval", "ADA compliance plan", "Fire marshal approval", "Zoning verification"],
      bestFor: "Adult Day providers seeking permanent facility ownership"
    },
    {
      name: "Tenant Improvement Loan",
      icon: Building,
      description: "Financing for build-out of leased adult day facility space",
      pros: [
        "Lower than purchase costs",
        "Landlord may contribute",
        "Can start faster",
        "Flexibility to relocate"
      ],
      cons: [
        "Investment in leased space",
        "Dependent on lease terms",
        "May lose improvements",
        "Landlord approval needed"
      ],
      typicalAmount: "$50,000 - $200,000",
      timeline: "4-8 weeks",
      requirements: ["Lease agreement", "Build-out plans", "Contractor bids", "Landlord consent"],
      bestFor: "New Adult Day programs wanting faster startup with leased space"
    }
  ],
  "home-health": [
    {
      name: "Healthcare Staffing Line of Credit",
      icon: Briefcase,
      description: "Revolving credit to cover payroll during billing cycles",
      pros: [
        "Flexible draw amounts",
        "Only pay interest on used funds",
        "Bridges billing gaps",
        "Can grow with business"
      ],
      cons: [
        "Variable interest rates",
        "Annual renewal required",
        "Personal guarantee typical",
        "Requires revenue history"
      ],
      typicalAmount: "$25,000 - $150,000",
      timeline: "2-4 weeks",
      requirements: ["6+ months operations", "AR aging report", "Personal guarantee", "Business financials"],
      bestFor: "Operating home health agencies managing cash flow during growth"
    },
    {
      name: "Medical Equipment Financing",
      icon: Heart,
      description: "Loans for medical supplies, technology, and clinical equipment",
      pros: [
        "Equipment is collateral",
        "Tax benefits (Section 179)",
        "Quick approval",
        "Preserve working capital"
      ],
      cons: [
        "Limited to equipment",
        "Equipment may depreciate",
        "Requires specific quotes",
        "Maintenance not included"
      ],
      typicalAmount: "$10,000 - $75,000",
      timeline: "1-2 weeks",
      requirements: ["Equipment quotes", "Vendor information", "Business registration", "Credit check"],
      bestFor: "Home health agencies equipping clinical staff"
    }
  ],
  "youth-housing": [
    {
      name: "QRTP Development Grants",
      icon: School,
      description: "State and federal grants supporting qualified residential treatment programs",
      pros: [
        "Non-repayable funding",
        "Demonstrates state support",
        "Can fund training/staffing",
        "Opens door to more funding"
      ],
      cons: [
        "Highly competitive",
        "Strict compliance requirements",
        "Reporting obligations",
        "Limited funding cycles"
      ],
      typicalAmount: "$25,000 - $250,000",
      timeline: "3-9 months",
      requirements: ["501(c)(3) status often required", "QRTP certification path", "Outcome measurement plan", "Trauma-informed care model"],
      bestFor: "Youth housing providers with established organizational capacity"
    },
    {
      name: "Foundation Grants",
      icon: Heart,
      description: "Private foundation funding for youth services and housing programs",
      pros: [
        "No repayment required",
        "Foundation relationships",
        "Can fund innovation",
        "Multiple funding sources"
      ],
      cons: [
        "Competitive application",
        "Restricted use of funds",
        "Reporting requirements",
        "Multi-year commitment"
      ],
      typicalAmount: "$10,000 - $100,000",
      timeline: "2-6 months",
      requirements: ["501(c)(3) or fiscal sponsor", "Program description", "Budget narrative", "Outcome metrics"],
      bestFor: "Youth housing programs with nonprofit structure"
    }
  ],
  "money-manager": [
    {
      name: "Professional Services Line of Credit",
      icon: Wallet,
      description: "Flexible credit for software, bonding, and professional development",
      pros: [
        "Low startup costs overall",
        "Flexible use of funds",
        "Build business credit",
        "Quick access to capital"
      ],
      cons: [
        "Personal guarantee required",
        "Variable rates",
        "Lower limits initially",
        "Annual fees may apply"
      ],
      typicalAmount: "$5,000 - $25,000",
      timeline: "1-2 weeks",
      requirements: ["Business registration", "Fiduciary bond quote", "Software requirements", "E&O insurance quote"],
      bestFor: "Money managers needing initial bonding and setup costs"
    }
  ],
  "agency-nonmed": [
    {
      name: "Staffing Agency Factoring",
      icon: Briefcase,
      description: "Sell invoices to get immediate cash flow for payroll",
      pros: [
        "Immediate cash (24-48 hours)",
        "No debt on books",
        "Grows with revenue",
        "Credit based on clients"
      ],
      cons: [
        "Expensive (2-5% per invoice)",
        "Reduces profit margins",
        "Client notification",
        "Long-term contracts"
      ],
      typicalAmount: "80-90% of invoice value",
      timeline: "1-2 days after setup",
      requirements: ["Established billing", "MCO contracts", "Clean AR aging", "Minimum invoice volume"],
      bestFor: "Growing agencies with cash flow timing challenges"
    }
  ]
};

// Provider-specific scenarios
export const providerScenarios: Record<ServiceProviderTypeId, FundingScenario[]> = {
  "icf": [
    {
      title: "The ICF Acquisition",
      situation: "Robert, a nursing home administrator for 12 years, wanted to purchase a struggling 8-bed ICF. The facility needed $400K for purchase plus $150K in renovations.",
      approach: "He combined SBA 504 loan ($350K), USDA Community Facilities loan ($150K), personal savings ($30K), and an investor partner ($50K equity stake).",
      outcome: "Acquired and renovated facility within 14 months. Reached full census in 6 months post-renovation with 95% Medicaid occupancy.",
      lessons: [
        "Started DODD certification process before closing",
        "Investor partner brought healthcare expertise",
        "USDA loan took 9 months - started early",
        "Renovated while maintaining partial operations"
      ],
      fundingMix: [
        { source: "SBA 504 Loan", amount: 350000, percentage: 60 },
        { source: "USDA Loan", amount: 150000, percentage: 26 },
        { source: "Investor Partner", amount: 50000, percentage: 9 },
        { source: "Personal Savings", amount: 30000, percentage: 5 },
      ]
    },
    {
      title: "The New ICF Build",
      situation: "A nonprofit wanted to develop a new 6-bed ICF in an underserved rural county. Board had limited cash but strong community support.",
      approach: "Secured OHFA gap financing ($200K), county economic development incentive ($75K), foundation grants ($100K), and CDFI construction loan ($300K).",
      outcome: "Completed construction in 18 months. Facility serves individuals transitioning from larger institutions.",
      lessons: [
        "Nonprofit status opened grant opportunities",
        "County incentive required job creation commitment",
        "Construction loan converted to permanent financing",
        "Community fundraising built local buy-in"
      ],
      fundingMix: [
        { source: "CDFI Construction Loan", amount: 300000, percentage: 44 },
        { source: "OHFA Gap Financing", amount: 200000, percentage: 30 },
        { source: "Foundation Grants", amount: 100000, percentage: 15 },
        { source: "County Incentive", amount: 75000, percentage: 11 },
      ]
    }
  ],
  "group-home": [
    {
      title: "The First Group Home",
      situation: "Tanya managed group homes for 10 years and wanted to open her own. She had $40,000 saved and found a suitable house for $280,000.",
      approach: "Used FHA 203(k) renovation loan ($260K), SBA Microloan ($35K for startup costs), and personal savings for remaining down payment and reserves.",
      outcome: "Opened doors 8 months after property purchase. DODD certified within 4 months of completion. Full census by month 6.",
      lessons: [
        "FHA loan allowed renovation financing",
        "Worked with DODD on site approval before purchase",
        "SBA microloan covered furniture, training, licensing",
        "Kept $15K reserve for first months operations"
      ],
      fundingMix: [
        { source: "FHA 203(k) Loan", amount: 260000, percentage: 78 },
        { source: "Personal Savings", amount: 40000, percentage: 12 },
        { source: "SBA Microloan", amount: 35000, percentage: 10 },
      ]
    },
    {
      title: "The Multi-Home Expansion",
      situation: "James operated one successful group home and wanted to add a second. His first home was profitable but cash was reinvested.",
      approach: "Used equity from first property ($80K HELOC), CDFI expansion loan ($75K), and retained earnings ($25K) for down payment and startup.",
      outcome: "Second home opened 6 months after first reached profitability. Shared administrative costs reduced overhead per home.",
      lessons: [
        "First home track record made financing easier",
        "HELOC provided flexible access to capital",
        "Hired assistant manager before expansion",
        "SSA referral relationships transferred to new home"
      ],
      fundingMix: [
        { source: "HELOC (Home 1 Equity)", amount: 80000, percentage: 44 },
        { source: "CDFI Expansion Loan", amount: 75000, percentage: 42 },
        { source: "Retained Earnings", amount: 25000, percentage: 14 },
      ]
    }
  ],
  "shared-living": [
    {
      title: "The Home Conversion",
      situation: "Lisa, a 15-year DSP, wanted to become a Shared Living provider using her own home. Needed $25,000 for accessibility modifications.",
      approach: "Combined CDFI microloan ($15K), home equity ($8K), and county DD board startup grant ($5K) for modifications and certification costs.",
      outcome: "Certified and caring for first individual within 4 months. Lower overhead than facility-based models led to profitability in month 2.",
      lessons: [
        "County board grant required 2-year commitment",
        "Home modifications increased property value",
        "Started with one individual, added second after 6 months",
        "Lower startup costs reduced financial stress"
      ],
      fundingMix: [
        { source: "CDFI Microloan", amount: 15000, percentage: 54 },
        { source: "Home Equity Line", amount: 8000, percentage: 28 },
        { source: "County DD Board Grant", amount: 5000, percentage: 18 },
      ]
    },
    {
      title: "The Career Transition",
      situation: "Marcus worked in residential management but wanted work-life balance. His family home needed minimal modifications.",
      approach: "Used personal savings ($12K) and a small family loan ($8K) for certification, training, and home preparations.",
      outcome: "Certified in 3 months with minimal debt. Income replaced previous salary within 6 months.",
      lessons: [
        "Kept part-time job during certification process",
        "Family loan had written 3-year repayment terms",
        "Built SSA relationships before leaving previous job",
        "Minimal modifications kept costs low"
      ],
      fundingMix: [
        { source: "Personal Savings", amount: 12000, percentage: 60 },
        { source: "Family Loan", amount: 8000, percentage: 40 },
      ]
    }
  ],
  "independent": [
    {
      title: "The DSP to Independent Provider",
      situation: "Angela worked as a DSP for 8 years and wanted to become an Independent Provider. Startup costs were minimal but she needed operating reserves.",
      approach: "Used personal savings ($8K), business credit card ($5K limit), and continued part-time DSP work during transition.",
      outcome: "Fully transitioned within 4 months. Built caseload through existing relationships with SSAs and families.",
      lessons: [
        "Lowest startup costs of all provider types",
        "Existing relationships were key to client acquisition",
        "Maintained income during credentialing process",
        "Business credit card only for emergencies"
      ],
      fundingMix: [
        { source: "Personal Savings", amount: 8000, percentage: 62 },
        { source: "Business Credit Card", amount: 5000, percentage: 38 },
      ]
    },
    {
      title: "The Specialized Independent",
      situation: "David had behavioral health background and wanted to provide specialized independent services. Needed training and certification investments.",
      approach: "Used SBA Microloan ($15K) for training, certifications, and marketing. Personal savings ($5K) for reserves.",
      outcome: "Higher reimbursement rates due to specialization. Reached full caseload in 5 months with waiting list.",
      lessons: [
        "Specialized training justified higher rates",
        "SSAs actively sought qualified providers",
        "SBA loan built business credit history",
        "Marketing investment paid off quickly"
      ],
      fundingMix: [
        { source: "SBA Microloan", amount: 15000, percentage: 75 },
        { source: "Personal Savings", amount: 5000, percentage: 25 },
      ]
    }
  ],
  "agency-nonmed": [
    {
      title: "The Agency Startup",
      situation: "Maria managed a day program and wanted to start her own agency. She had $25,000 saved but needed $80,000 for proper launch.",
      approach: "Combined personal savings ($25K), SBA Microloan ($35K), CDFI loan ($15K), and family investment ($15K with promissory note).",
      outcome: "Launched with 5 staff serving 12 individuals. Reached profitability in month 9 with strong SSA relationships.",
      lessons: [
        "Started billing quickly with good MCO relationships",
        "Family investment had formal documentation",
        "Hired experienced billing person from day one",
        "Cash reserves critical for 60-day payment cycle"
      ],
      fundingMix: [
        { source: "SBA Microloan", amount: 35000, percentage: 39 },
        { source: "Personal Savings", amount: 25000, percentage: 28 },
        { source: "CDFI Loan", amount: 15000, percentage: 17 },
        { source: "Family Investment", amount: 15000, percentage: 17 },
      ]
    },
    {
      title: "The Phased Agency Build",
      situation: "Kevin had limited savings ($10K) but strong DSP network. Wanted to start lean and grow strategically.",
      approach: "Minimal startup with CDFI microloan ($20K), business credit card ($10K), and sweat equity approach.",
      outcome: "Started with 2 DSPs including himself. Scaled to 8 staff over 18 months with organic growth.",
      lessons: [
        "Owner worked as DSP initially to reduce costs",
        "Paid credit card off monthly to avoid interest",
        "Hired slowly, only when contracts justified",
        "Reinvested all profit for first year"
      ],
      fundingMix: [
        { source: "CDFI Microloan", amount: 20000, percentage: 50 },
        { source: "Personal Savings", amount: 10000, percentage: 25 },
        { source: "Business Credit Card", amount: 10000, percentage: 25 },
      ]
    }
  ],
  "home-health": [
    {
      title: "The Clinical Entrepreneur",
      situation: "Patricia, an RN with 15 years experience, wanted to start a home health agency. Needed $150,000 for licensing, staffing, and operations.",
      approach: "Used SBA 7(a) loan ($100K), healthcare-specific line of credit ($30K), and personal investment ($25K).",
      outcome: "Licensed within 6 months. Grew to 20 clinical staff in 2 years with multiple MCO contracts.",
      lessons: [
        "ODH licensing required significant documentation",
        "Line of credit essential for payroll during billing gaps",
        "MCO credentialing took 3-4 months per plan",
        "Hired experienced biller before seeing patients"
      ],
      fundingMix: [
        { source: "SBA 7(a) Loan", amount: 100000, percentage: 65 },
        { source: "Healthcare Line of Credit", amount: 30000, percentage: 19 },
        { source: "Personal Investment", amount: 25000, percentage: 16 },
      ]
    },
    {
      title: "The Home Care Focus",
      situation: "Thomas ran a small caregiving business and wanted to add licensed home care services for Medicaid clients.",
      approach: "Leveraged existing business revenue, added CDFI expansion loan ($40K), and equipment financing ($15K).",
      outcome: "Added home care license within 4 months. Existing client relationships provided immediate referrals.",
      lessons: [
        "Existing business cash flow funded transition",
        "Equipment financing preserved working capital",
        "Staff training was largest time investment",
        "MCO relationships from existing business helped"
      ],
      fundingMix: [
        { source: "Business Cash Flow", amount: 30000, percentage: 35 },
        { source: "CDFI Expansion Loan", amount: 40000, percentage: 47 },
        { source: "Equipment Financing", amount: 15000, percentage: 18 },
      ]
    }
  ],
  "youth-housing": [
    {
      title: "The QRTP Development",
      situation: "A foster care nonprofit wanted to develop QRTP capacity. Board approved $100K organizational investment but needed $300K more.",
      approach: "Secured ODJFS startup grant ($150K), foundation grants ($75K), CDFI loan ($50K), and organizational funds ($100K).",
      outcome: "Licensed QRTP serving 8 youth within 12 months. Strong outcomes led to additional placement contracts.",
      lessons: [
        "ODJFS grant required detailed outcomes framework",
        "Foundation grants came from youth-focused funders",
        "Board commitment demonstrated organizational stability",
        "Trauma-informed training was significant investment"
      ],
      fundingMix: [
        { source: "ODJFS Grant", amount: 150000, percentage: 40 },
        { source: "Organizational Funds", amount: 100000, percentage: 27 },
        { source: "Foundation Grants", amount: 75000, percentage: 20 },
        { source: "CDFI Loan", amount: 50000, percentage: 13 },
      ]
    },
    {
      title: "The Transitional Housing Start",
      situation: "Sandra wanted to provide transitional housing for aging-out foster youth. Found suitable property but needed renovation funding.",
      approach: "Combined OHFA housing funds ($80K), private foundation grant ($40K), county Bridges program ($20K), and personal savings ($15K).",
      outcome: "Opened 6-bed transitional housing program. Strong PCSA partnerships ensured consistent referrals.",
      lessons: [
        "OHFA process required housing counseling certification",
        "Foundation relationships built over 2 years",
        "County Bridges program provided ongoing support",
        "Started with older youth (18+) to simplify licensing"
      ],
      fundingMix: [
        { source: "OHFA Housing Funds", amount: 80000, percentage: 52 },
        { source: "Foundation Grant", amount: 40000, percentage: 26 },
        { source: "County Bridges Program", amount: 20000, percentage: 13 },
        { source: "Personal Savings", amount: 15000, percentage: 9 },
      ]
    }
  ],
  "money-manager": [
    {
      title: "The Rep Payee Service",
      situation: "Carol, a social worker, wanted to become a Representative Payee. Needed bonding, software, and certification.",
      approach: "Used personal savings ($8K) and small CDFI microloan ($7K) for bonding, software, and initial operations.",
      outcome: "SSA-certified within 3 months. Built caseload to 25 beneficiaries in first year.",
      lessons: [
        "Lowest startup costs of facility-based services",
        "SSA certification process was straightforward",
        "Bonding required but affordable",
        "Software investment improved efficiency"
      ],
      fundingMix: [
        { source: "Personal Savings", amount: 8000, percentage: 53 },
        { source: "CDFI Microloan", amount: 7000, percentage: 47 },
      ]
    },
    {
      title: "The Financial Services Expansion",
      situation: "An existing money manager wanted to add STABLE account management and expand services.",
      approach: "Reinvested business profits ($10K), added professional development budget ($5K), and marketing investment ($3K).",
      outcome: "Added 15 STABLE accounts in first year. Higher-value services improved revenue per client.",
      lessons: [
        "Existing client base provided expansion opportunities",
        "STABLE certification was low-cost addition",
        "Professional credentials attracted referrals",
        "Cross-selling existing clients was efficient"
      ],
      fundingMix: [
        { source: "Business Reinvestment", amount: 10000, percentage: 56 },
        { source: "Professional Development", amount: 5000, percentage: 28 },
        { source: "Marketing Budget", amount: 3000, percentage: 16 },
      ]
    }
  ],
  "medical-transport": [
    {
      title: "The Fleet Startup",
      situation: "Michael, a former transit driver, wanted to start an NEMT company. Needed 3 wheelchair-accessible vehicles to be viable.",
      approach: "Used commercial vehicle financing ($180K for 3 vehicles), SBA Microloan ($25K for ops), and personal savings ($20K).",
      outcome: "Launched with 3 vehicles and 4 drivers. Secured MCO contracts within 4 months. Broke even by month 8.",
      lessons: [
        "Vehicle financing was largest cost component",
        "MCO credentialing started before vehicles arrived",
        "Insurance costs higher than expected",
        "Started in underserved rural routes"
      ],
      fundingMix: [
        { source: "Vehicle Financing", amount: 180000, percentage: 80 },
        { source: "SBA Microloan", amount: 25000, percentage: 11 },
        { source: "Personal Savings", amount: 20000, percentage: 9 },
      ]
    },
    {
      title: "The Single Vehicle Start",
      situation: "Rosa wanted to minimize risk with one vehicle and grow based on demand. Had limited savings but good credit.",
      approach: "Leased one wheelchair van ($1,500/month), used business credit card ($10K) for startup, and personal savings ($8K).",
      outcome: "Profitable within 4 months on single vehicle. Added second vehicle in month 10 from cash flow.",
      lessons: [
        "Leasing reduced upfront capital needs",
        "Started with one MCO relationship, expanded",
        "Personal driving initially kept costs low",
        "Cash flow from operations funded growth"
      ],
      fundingMix: [
        { source: "Vehicle Lease (Year 1)", amount: 18000, percentage: 50 },
        { source: "Business Credit Card", amount: 10000, percentage: 28 },
        { source: "Personal Savings", amount: 8000, percentage: 22 },
      ]
    }
  ],
  "adult-day": [
    {
      title: "The Community Center Model",
      situation: "A church wanted to start an Adult Day program in underutilized space.",
      approach: "Church provided space at reduced rent, secured CDFI loan ($75K), foundation grant ($50K), and congregation fundraising ($25K).",
      outcome: "Opened 20-person capacity program. Community partnership reduced facility costs significantly.",
      lessons: ["Existing space reduced biggest cost barrier", "Church partnership required formal lease agreement", "Foundation grant came from aging services funder", "Congregation connections provided initial referrals"],
      fundingMix: [
        { source: "CDFI Loan", amount: 75000, percentage: 50 },
        { source: "Foundation Grant", amount: 50000, percentage: 33 },
        { source: "Congregation Fundraising", amount: 25000, percentage: 17 },
      ]
    },
    {
      title: "The Purpose-Built Program",
      situation: "Jennifer wanted to open a specialized Adult Day for individuals with dementia.",
      approach: "Used SBA 504 loan ($300K for facility), tenant improvement loan ($80K), personal investment ($50K), and family backing ($30K).",
      outcome: "Opened 30-person memory care day program. Specialized focus commanded premium rates.",
      lessons: ["Memory care design required specialized consultant", "SBA 504 required owner-occupied commercial property", "Dementia certification required additional training", "Family investment structured as convertible note"],
      fundingMix: [
        { source: "SBA 504 Loan", amount: 300000, percentage: 65 },
        { source: "Tenant Improvement", amount: 80000, percentage: 18 },
        { source: "Personal Investment", amount: 50000, percentage: 11 },
        { source: "Family Investment", amount: 30000, percentage: 6 },
      ]
    }
  ],
  "vocational-hab": [
    {
      title: "The Community-Based Launch",
      situation: "Marcus, a veteran job coach, wanted to start a vocational hab program with minimal overhead.",
      approach: "Used personal savings ($40K) for startup costs. Partnered with local businesses for community-based job sites, avoiding facility costs.",
      outcome: "Enrolled 12 participants within 8 months. Low overhead meant profitability at month 5.",
      lessons: ["Community-based model eliminates facility costs", "Employer partnerships are free marketing", "Transportation for job coaches is the main variable cost", "Employment outcomes attract more referrals"],
      fundingMix: [
        { source: "Personal Savings", amount: 40000, percentage: 80 },
        { source: "Small Business Grant", amount: 10000, percentage: 20 },
      ]
    },
    {
      title: "The Training Center Model",
      situation: "A nonprofit wanted to add vocational hab with a dedicated training workshop space.",
      approach: "Secured CDFI loan ($60K), OOD partnership grant ($25K), and personal investment ($15K) for facility and equipment.",
      outcome: "Opened workshop serving 15 participants. Mix of facility-based and community-based programming.",
      lessons: ["OOD partnerships can provide startup support", "Workshop equipment requires ongoing maintenance budget", "Dual model (facility + community) provides flexibility", "Transition from workshop to community placement is the goal"],
      fundingMix: [
        { source: "CDFI Loan", amount: 60000, percentage: 60 },
        { source: "OOD Partnership", amount: 25000, percentage: 25 },
        { source: "Personal Investment", amount: 15000, percentage: 15 },
      ]
    }
  ]
};

// Provider-specific pitfalls
export const providerPitfalls: Record<ServiceProviderTypeId, FundingPitfall[]> = {
  "icf": [
    {
      title: "Underestimating Renovation Costs",
      description: "ICF facilities must meet strict ODH and fire safety requirements that often require expensive modifications",
      severity: "critical",
      avoidance: "Get professional assessments before purchase. Budget 30% contingency for renovation."
    },
    {
      title: "Certification Timeline Miscalculation",
      description: "DODD ICF certification can take 12-18 months, during which you have no revenue but ongoing costs",
      severity: "critical",
      avoidance: "Have 18+ months of operating reserves or maintain other income during certification"
    },
    {
      title: "Staffing Requirements Surprise",
      description: "ICFs require 24/7 qualified staffing ratios that significantly impact operating costs",
      severity: "high",
      avoidance: "Model staffing costs at full census before committing to facility acquisition"
    },
    {
      title: "Taking on Facility Debt Too Early",
      description: "Purchasing before certification approval leaves you with debt and no clear path to revenue",
      severity: "critical",
      avoidance: "Get preliminary DODD approval before closing on property"
    }
  ],
  "group-home": [
    {
      title: "Wrong Property Purchase",
      description: "Buying a home that doesn't meet DODD site requirements or has zoning issues",
      severity: "critical",
      avoidance: "Get DODD site pre-approval and verify zoning before purchase"
    },
    {
      title: "Underestimating Renovation Timeline",
      description: "Accessibility modifications and fire safety upgrades take longer than expected",
      severity: "high",
      avoidance: "Add 2-3 months buffer to contractor estimates. Have contingency housing."
    },
    {
      title: "Cash Flow Gap Miscalculation",
      description: "The 60-90 day billing cycle depletes reserves before first payment arrives",
      severity: "critical",
      avoidance: "Have 4+ months of operating expenses in reserve before opening"
    },
    {
      title: "Insufficient Insurance Coverage",
      description: "Standard homeowner's insurance doesn't cover group home operations",
      severity: "high",
      avoidance: "Get commercial liability and professional liability quotes before purchase"
    }
  ],
  "shared-living": [
    {
      title: "Home Modification Underestimation",
      description: "Accessibility requirements may cost more than expected for existing homes",
      severity: "medium",
      avoidance: "Get professional accessibility assessment before committing"
    },
    {
      title: "Family Boundary Issues",
      description: "Shared living in family home can create work-life balance challenges",
      severity: "high",
      avoidance: "Establish clear boundaries and respite plan before certification"
    },
    {
      title: "Income Disruption Risk",
      description: "If individual leaves placement, income stops immediately",
      severity: "high",
      avoidance: "Maintain emergency fund equal to 3 months income"
    },
    {
      title: "Insurance Gap",
      description: "Personal homeowner's insurance may not cover shared living activities",
      severity: "medium",
      avoidance: "Add professional liability rider before accepting first individual"
    }
  ],
  "independent": [
    {
      title: "No Business Separation",
      description: "Mixing personal and business finances creates tax and liability problems",
      severity: "high",
      avoidance: "Open separate business account and track all expenses from day one"
    },
    {
      title: "Insufficient Emergency Reserve",
      description: "One slow month or late payment can create financial crisis",
      severity: "medium",
      avoidance: "Maintain 3 months of personal expenses as untouchable reserve"
    },
    {
      title: "Tax Surprise",
      description: "Self-employment taxes (15.3%) catch new independent providers off guard",
      severity: "high",
      avoidance: "Set aside 30% of each payment for taxes quarterly"
    },
    {
      title: "Over-reliance on Single Client",
      description: "If one client relationship ends, income drops dramatically",
      severity: "medium",
      avoidance: "Diversify caseload - no single client over 30% of income"
    }
  ],
  "agency-nonmed": [
    {
      title: "Payroll Cash Flow Crisis",
      description: "Must pay staff weekly/biweekly but MCO payments come 60-90 days later",
      severity: "critical",
      avoidance: "Have 3+ months payroll in reserve or established line of credit"
    },
    {
      title: "MCO Credentialing Delays",
      description: "Can't bill until credentialed, which can take 3-4 months per MCO",
      severity: "high",
      avoidance: "Start credentialing 6 months before planned launch"
    },
    {
      title: "Hiring Too Fast",
      description: "Bringing on staff before client contracts are confirmed",
      severity: "high",
      avoidance: "Hire only when you have signed service agreements"
    },
    {
      title: "Billing System Inadequacy",
      description: "Manual or inadequate billing leads to rejected claims and delayed payments",
      severity: "critical",
      avoidance: "Invest in proper billing software and trained biller from start"
    }
  ],
  "home-health": [
    {
      title: "Clinical Staffing Costs",
      description: "RNs and LPNs command premium wages that strain startup budgets",
      severity: "critical",
      avoidance: "Model staffing costs at realistic wages for your market"
    },
    {
      title: "MCO Contract Complexity",
      description: "Each MCO has different documentation and billing requirements",
      severity: "high",
      avoidance: "Hire experienced biller familiar with Ohio MCO requirements"
    },
    {
      title: "POC Documentation Failures",
      description: "Plan of Care documentation errors lead to denied claims",
      severity: "critical",
      avoidance: "Train all clinical staff on POC requirements before first visit"
    },
    {
      title: "EVV Compliance Issues",
      description: "Electronic Visit Verification failures result in non-payment",
      severity: "high",
      avoidance: "Test EVV system thoroughly and train all staff before launch"
    }
  ],
  "youth-housing": [
    {
      title: "Trauma-Informed Care Gaps",
      description: "QRTP requirements for trauma-informed care require significant staff training investment",
      severity: "critical",
      avoidance: "Budget for comprehensive trauma-informed training for all staff"
    },
    {
      title: "Licensing Timeline",
      description: "QRTP and foster care licensing can take 12+ months",
      severity: "high",
      avoidance: "Have 15+ months of reserves or alternative income during licensing"
    },
    {
      title: "High Staff Turnover Impact",
      description: "Youth housing has high burnout rates affecting continuity of care",
      severity: "high",
      avoidance: "Budget for competitive wages and invest in staff support programs"
    },
    {
      title: "Outcome Measurement Requirements",
      description: "QRTP requires specific outcomes tracking that needs systems and training",
      severity: "medium",
      avoidance: "Implement outcomes tracking system before accepting first placement"
    }
  ],
  "money-manager": [
    {
      title: "Bonding Lapses",
      description: "Letting fiduciary bond expire can result in immediate decertification",
      severity: "critical",
      avoidance: "Set up auto-renewal and calendar reminders 60 days before expiration"
    },
    {
      title: "Record-Keeping Failures",
      description: "SSA audits require detailed documentation of all transactions",
      severity: "high",
      avoidance: "Use dedicated money management software with audit trail"
    },
    {
      title: "Commingling Funds",
      description: "Mixing beneficiary funds with business accounts is grounds for decertification",
      severity: "critical",
      avoidance: "Maintain separate accounts for each beneficiary"
    },
    {
      title: "E&O Insurance Gap",
      description: "Professional mistakes without Errors & Omissions coverage creates personal liability",
      severity: "high",
      avoidance: "Maintain adequate E&O coverage from day one"
    }
  ],
  "medical-transport": [
    {
      title: "Vehicle Depreciation Trap",
      description: "Wheelchair-accessible vehicles depreciate quickly while loans remain high",
      severity: "high",
      avoidance: "Consider leasing for first 2 years to reduce risk"
    },
    {
      title: "Insurance Cost Underestimation",
      description: "Commercial vehicle insurance with medical transport riders is expensive",
      severity: "critical",
      avoidance: "Get insurance quotes before vehicle purchase decisions"
    },
    {
      title: "MCO Rate Compression",
      description: "MCO reimbursement rates may not cover full operating costs",
      severity: "high",
      avoidance: "Calculate true cost per mile before accepting contracts"
    },
    {
      title: "Driver Qualification Requirements",
      description: "ODM requires specific driver certifications and background checks",
      severity: "medium",
      avoidance: "Factor driver training and certification costs into startup budget"
    }
  ],
  "adult-day": [
    { title: "Facility Build-Out Overruns", description: "ADA compliance and fire code requirements increase construction costs", severity: "critical", avoidance: "Get code compliance review before signing lease or purchase" },
    { title: "Census Ramp-Up Misjudgment", description: "Facilities have high fixed costs but take time to reach full census", severity: "critical", avoidance: "Have 12+ months of operating reserves for ramp-up period" },
    { title: "Transportation Responsibility", description: "Many participants need transportation, adding unexpected costs", severity: "high", avoidance: "Clarify transportation expectations with families and budget accordingly" },
    { title: "Staffing Ratio Requirements", description: "Maintaining required staff ratios during low census periods strains budgets", severity: "high", avoidance: "Model break-even census point including all staffing requirements" }
  ],
  "vocational-hab": [
    { title: "Employer Partnership Instability", description: "Employer job sites can close or change without notice, disrupting placements", severity: "critical", avoidance: "Maintain 3x more employer partnerships than current placements need" },
    { title: "Transportation Cost Underestimation", description: "Community-based services require significant job coach transportation", severity: "high", avoidance: "Budget mileage reimbursement for all job coaches at IRS rates" },
    { title: "Employment Outcome Pressure", description: "DODD and OOD track employment outcomes—low placement rates risk referrals", severity: "high", avoidance: "Track and report competitive employment outcomes consistently" },
    { title: "Benefits Counseling Gaps", description: "Participants may refuse work due to fear of losing SSI/SSDI benefits", severity: "medium", avoidance: "Train staff in benefits counseling and work incentives (PASS, IRWE)" }
  ]
};

// Function to get funding options for a specific provider type
export function getFundingOptionsForProvider(providerId: ProviderTypeId | null): FundingOption[] {
  const specificOptions = providerId ? providerSpecificFundingOptions[providerId] || [] : [];
  return [...baseFundingOptions, ...specificOptions];
}

// Function to get scenarios for a specific provider type
export function getScenariosForProvider(providerId: ProviderTypeId | null): FundingScenario[] {
  if (!providerId) {
    // Return a mix of scenarios from different provider types when no selection
    return [
      providerScenarios["group-home"][0],
      providerScenarios["agency-nonmed"][0],
      providerScenarios["shared-living"][0],
    ];
  }
  return providerScenarios[providerId] || [];
}

// Function to get pitfalls for a specific provider type
export function getPitfallsForProvider(providerId: ProviderTypeId | null): FundingPitfall[] {
  if (!providerId) {
    // Return common pitfalls when no selection
    return [
      {
        title: "Taking on Too Much Debt",
        description: "High debt payments can cripple cash flow during the 60-90 day payment gap",
        severity: "critical",
        avoidance: "Keep total debt service under 20% of projected monthly revenue"
      },
      {
        title: "Informal Family Agreements",
        description: "Verbal agreements lead to misunderstandings and damaged relationships",
        severity: "high",
        avoidance: "Always use written promissory notes, even with family"
      },
      {
        title: "Underestimating Startup Costs",
        description: "Running out of capital before revenue stabilizes",
        severity: "critical",
        avoidance: "Add 20-30% buffer to all cost estimates"
      },
      {
        title: "Not Having Emergency Reserve",
        description: "One unexpected expense derails the entire operation",
        severity: "high",
        avoidance: "Maintain 2+ months of expenses as untouchable reserve"
      },
    ];
  }
  return providerPitfalls[providerId] || [];
}
