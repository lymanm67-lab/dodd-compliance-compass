import type { ProviderTypeId, ServiceProviderTypeId } from "@/constants/providerTypes";

// Provider-specific pitfalls
export const PROVIDER_PITFALLS: Record<ServiceProviderTypeId, {
  pitfalls: Array<{
    id: string;
    title: string;
    severity: "critical" | "high" | "medium";
    description: string;
    impact: string;
    avoidance: string;
  }>;
  ttsScript: string;
}> = {
  "group-home": {
    pitfalls: [
      {
        id: "property-costs",
        title: "Underestimating Property Costs",
        severity: "critical",
        description: "Group home purchases or leases require fire safety, accessibility, and zoning compliance that add 20-40% to base costs",
        impact: "Many new group home operators run out of capital during property modifications",
        avoidance: "Budget $25-50K for property modifications beyond purchase/lease. Get fire marshal pre-approval before signing any lease."
      },
      {
        id: "staffing-247",
        title: "24/7 Staffing Cash Burn",
        severity: "critical",
        description: "Group homes require round-the-clock coverage—16.8 FTE hours per day minimum",
        impact: "Staffing costs can reach $15-20K/month before any revenue arrives",
        avoidance: "Calculate exact staffing costs for 3 months before launch. Plan for overtime and call-offs."
      },
      {
        id: "census-rampup",
        title: "Slow Census Ramp-Up",
        severity: "high",
        description: "Most group homes don't fill all beds immediately—expect 6-12 months to full census",
        impact: "Fixed costs remain high while revenue is 25-50% of capacity",
        avoidance: "Plan financially for 50% census for first 6 months. Have referral commitments before opening."
      },
      {
        id: "utility-surprise",
        title: "Utility and Maintenance Costs",
        severity: "medium",
        description: "24/7 occupied homes have significantly higher utility and repair costs than expected",
        impact: "Monthly utilities can exceed $500-800; repairs average $200-400/month",
        avoidance: "Budget $1,000-1,200/month for utilities and maintenance reserves."
      }
    ],
    ttsScript: "Here are critical financial pitfalls for Group Home providers. First, property costs. Fire safety, accessibility, and zoning compliance add 20 to 40 percent beyond base property costs. Budget 25 to 50 thousand for modifications. Second, 24/7 staffing burns cash fast—expect 15 to 20 thousand monthly in staffing before revenue. Third, census ramp-up is slow. Plan for 50 percent occupancy for the first 6 months. Finally, utilities and maintenance in a 24/7 home run 1,000 to 1,200 monthly."
  },
  "icf": {
    pitfalls: [
      {
        id: "certification-timeline",
        title: "Extended Certification Timeline",
        severity: "critical",
        description: "ICF certification through CMS can take 8-12 months with no revenue during this period",
        impact: "Operators commonly exhaust capital waiting for Medicare/Medicaid certification",
        avoidance: "Plan for 12 months of operating expenses before any revenue. Start certification process before property acquisition."
      },
      {
        id: "clinical-staffing",
        title: "Clinical Staffing Requirements",
        severity: "critical",
        description: "ICFs require 24/7 nursing coverage, QIDPs, and medical oversight—specialized staff command higher wages",
        impact: "Clinical staff costs can be 40-60% higher than standard group home staffing",
        avoidance: "Budget $25-35K monthly for clinical staff. Build nursing relationships early."
      },
      {
        id: "life-safety",
        title: "Life Safety Code Compliance",
        severity: "high",
        description: "ICF facilities must meet federal Life Safety Code—far more stringent than residential standards",
        impact: "Life Safety deficiencies can delay certification by months and cost $50-100K to remediate",
        avoidance: "Hire a Life Safety consultant before property selection. Budget $75K minimum for compliance."
      },
      {
        id: "cost-reporting",
        title: "Cost Report Complexity",
        severity: "medium",
        description: "ICF billing requires annual cost reports—errors can result in payback requirements",
        impact: "Improper cost reporting can create unexpected liabilities of $50K+",
        avoidance: "Hire experienced ICF billing consultants from day one. Budget $10-15K annually for cost report preparation."
      }
    ],
    ttsScript: "Critical financial pitfalls for ICF providers. First, certification takes 8 to 12 months with zero revenue—plan for 12 months of expenses. Second, clinical staffing with 24/7 nursing costs 40 to 60 percent more than standard group homes. Third, Life Safety Code compliance can cost 75 thousand or more—hire a consultant before property selection. Finally, cost report errors can create 50 thousand or more in unexpected liabilities—hire experienced billing consultants."
  },
  "shared-living": {
    pitfalls: [
      {
        id: "caregiver-turnover",
        title: "Caregiver Turnover Impact",
        severity: "critical",
        description: "When a host family leaves, you lose both the placement and must find emergency alternatives",
        impact: "Caregiver turnover can eliminate 100% of revenue from that placement overnight",
        avoidance: "Maintain relationships with 2-3 backup host families. Have emergency placement protocols."
      },
      {
        id: "home-modification",
        title: "Accessibility Modifications",
        severity: "high",
        description: "Host homes may need accessibility modifications you're responsible for",
        impact: "Unexpected modification costs of $5-15K can strain limited budgets",
        avoidance: "Assess homes thoroughly before certification. Include modification clauses in caregiver agreements."
      },
      {
        id: "daily-rate-math",
        title: "Daily Rate Misunderstanding",
        severity: "high",
        description: "Daily rates seem generous but must cover caregiver compensation, oversight, and your margin",
        impact: "Many providers set caregiver pay too high and have no margin left",
        avoidance: "Calculate: Daily rate minus caregiver pay minus overhead equals your margin. Ensure it's sustainable."
      },
      {
        id: "monitoring-costs",
        title: "Monitoring and Support Costs",
        severity: "medium",
        description: "You're responsible for ongoing caregiver support, training, and compliance monitoring",
        impact: "Administrative costs often exceed expected margin on placements",
        avoidance: "Budget 15-20 hours monthly per placement for monitoring and support activities."
      }
    ],
    ttsScript: "Financial pitfalls for Shared Living providers. First, caregiver turnover can eliminate 100 percent of revenue overnight—maintain backup host families. Second, accessibility modifications can cost 5 to 15 thousand unexpectedly. Third, understand daily rate math—your margin is what's left after caregiver pay and overhead. Finally, budget 15 to 20 hours monthly per placement for monitoring and support."
  },
  "independent": {
    pitfalls: [
      {
        id: "self-employment-tax",
        title: "Self-Employment Tax Surprise",
        severity: "critical",
        description: "Independent providers owe 15.3% self-employment tax on top of income tax",
        impact: "Many providers don't save for taxes and face IRS problems",
        avoidance: "Set aside 25-30% of every payment for taxes. Pay quarterly estimated taxes."
      },
      {
        id: "no-benefits",
        title: "No Employee Benefits",
        severity: "high",
        description: "You must purchase your own health insurance, have no PTO, and no retirement contributions",
        impact: "True income is significantly less than gross billing when benefits are factored",
        avoidance: "Budget $500-1,000 monthly for health insurance. Factor this into your sustainable billing needs."
      },
      {
        id: "client-concentration",
        title: "Client Concentration Risk",
        severity: "high",
        description: "Losing one client when you only have 2-3 dramatically impacts income",
        impact: "One client leaving can eliminate 30-50% of income overnight",
        avoidance: "Build to at least 5 clients before considering this sustainable income."
      },
      {
        id: "documentation-burden",
        title: "Documentation Without Support",
        severity: "medium",
        description: "You handle all documentation, billing, and compliance alone",
        impact: "Administrative time reduces billable hours; errors cause payment delays",
        avoidance: "Block 5-10 hours weekly for administrative tasks. Consider billing software."
      }
    ],
    ttsScript: "Financial pitfalls for Independent Providers. First, self-employment tax adds 15.3 percent—set aside 25 to 30 percent of every payment. Second, you have no benefits—budget 500 to 1,000 monthly for health insurance alone. Third, client concentration risk means losing one of three clients eliminates 30 to 50 percent of income. Finally, block 5 to 10 hours weekly for documentation and billing."
  },
  "agency-nonmed": {
    pitfalls: [
      {
        id: "cash-flow-gap",
        title: "60-90 Day Payment Gap",
        severity: "critical",
        description: "Ohio Medicaid and MCOs pay 60-90 days after service—you fund payroll until then",
        impact: "Most common cause of agency failure in Year 1",
        avoidance: "Have 3-4 months of payroll in reserve before launching."
      },
      {
        id: "employer-taxes",
        title: "Employer Tax Burden",
        severity: "critical",
        description: "Employer payroll taxes add 15-20% on top of wages",
        impact: "A $15/hour DSP actually costs you $17-18/hour",
        avoidance: "When calculating margins, add 18% to all wage costs."
      },
      {
        id: "workers-comp",
        title: "Workers' Compensation Costs",
        severity: "high",
        description: "DD provider workers' comp rates in Ohio run 3-5% of payroll",
        impact: "Unexpected workers' comp premiums can be $500-2,000 monthly",
        avoidance: "Get workers' comp quotes before setting rates and staffing plans."
      },
      {
        id: "evv-compliance",
        title: "EVV Compliance Costs",
        severity: "medium",
        description: "Electronic Visit Verification requires systems, training, and monitoring",
        impact: "Non-compliant visits don't get paid—even if service was provided",
        avoidance: "Budget $50-150/month for EVV software. Train staff thoroughly before billing."
      }
    ],
    ttsScript: "Financial pitfalls for Agency Providers. First, the 60 to 90 day payment gap is the number one killer—have 3 to 4 months payroll in reserve. Second, employer taxes add 15 to 20 percent—a 15 dollar per hour DSP costs you 17 to 18 dollars. Third, workers' comp runs 3 to 5 percent of payroll. Finally, EVV non-compliance means you don't get paid even if service was provided."
  },
  "home-health": {
    pitfalls: [
      {
        id: "odh-timeline",
        title: "ODH Licensure Timeline",
        severity: "critical",
        description: "Ohio Department of Health licensure can take 4-6 months with no billing allowed during process",
        impact: "Clinical staff costs accumulate while waiting for licensure approval",
        avoidance: "Start ODH application 6+ months before planned launch. Have staff lined up but not hired until approval."
      },
      {
        id: "mco-credentialing",
        title: "MCO Credentialing Delays",
        severity: "critical",
        description: "Each MCO requires separate credentialing—3-6 months per payer",
        impact: "You may be licensed but unable to bill major payers for months",
        avoidance: "Submit MCO applications simultaneously with ODH. Target 2-3 MCOs initially."
      },
      {
        id: "clinical-liability",
        title: "Professional Liability Insurance",
        severity: "high",
        description: "Clinical services require professional liability coverage beyond general liability",
        impact: "Professional liability can cost $5,000-15,000 annually depending on services",
        avoidance: "Get insurance quotes before setting rates. Include coverage for all clinical disciplines."
      },
      {
        id: "supervision-requirements",
        title: "Clinical Supervision Costs",
        severity: "high",
        description: "RN supervision of aides, LPN oversight, and documentation review require non-billable time",
        impact: "15-25% of clinical staff time may be non-billable supervision",
        avoidance: "Factor supervision ratios into staffing models. Don't assume all RN time is billable."
      }
    ],
    ttsScript: "Financial pitfalls for Home Health providers. First, ODH licensure takes 4 to 6 months with no billing allowed—start 6 months before launch. Second, MCO credentialing adds 3 to 6 months per payer on top of licensure. Third, professional liability insurance costs 5 to 15 thousand annually. Finally, 15 to 25 percent of clinical staff time may be non-billable supervision."
  },
  "youth-housing": {
    pitfalls: [
      {
        id: "pcsa-relationship",
        title: "PCSA Relationship Dependency",
        severity: "critical",
        description: "Youth housing placements come primarily through PCSA relationships—no relationship means no referrals",
        impact: "Operators without PCSA connections can wait 6-12 months for first placement",
        avoidance: "Build PCSA relationships 12+ months before opening. Consider hiring someone with PCSA connections."
      },
      {
        id: "therapeutic-staffing",
        title: "Therapeutic Staffing Costs",
        severity: "critical",
        description: "QRTPs require licensed clinical staff for trauma-informed care—higher wages than DD services",
        impact: "Clinical staff can cost $80-120K annually; multiple positions required",
        avoidance: "Budget for LISW or LPCC supervision. Consider contract clinical services initially."
      },
      {
        id: "accreditation-costs",
        title: "Accreditation Requirements",
        severity: "high",
        description: "QRTPs require Joint Commission or CARF accreditation—costly and time-consuming",
        impact: "Accreditation costs $15-25K plus 6-12 months of preparation",
        avoidance: "Begin accreditation process immediately after PCSA certification. Budget for consultant support."
      },
      {
        id: "placement-variability",
        title: "Placement Volume Unpredictability",
        severity: "high",
        description: "Youth placements vary dramatically—you may have 2 placements one month and 0 the next",
        impact: "Revenue is highly variable while fixed costs remain constant",
        avoidance: "Plan for 50% average occupancy in year one. Maintain emergency reserves for low-census months."
      }
    ],
    ttsScript: "Financial pitfalls for Youth Housing providers. First, PCSA relationships are everything—without them, expect 6 to 12 months for your first placement. Second, therapeutic staffing with licensed clinicians costs 80 to 120 thousand annually. Third, QRTP accreditation costs 15 to 25 thousand plus preparation time. Finally, placement volume is unpredictable—plan for 50 percent occupancy in year one."
  },
  "money-manager": {
    pitfalls: [
      {
        id: "bonding-requirements",
        title: "Bonding and Insurance Costs",
        severity: "critical",
        description: "Money managers must be bonded and carry fiduciary liability insurance",
        impact: "Surety bond ($2-5K) plus insurance ($1,500-3,000) are required before serving clients",
        avoidance: "Budget $5-8K for bonding and insurance before marketing services."
      },
      {
        id: "ssa-timeline",
        title: "Representative Payee Approval",
        severity: "high",
        description: "SSA representative payee designation takes 2-4 months per individual",
        impact: "You cannot manage SSA benefits until approved—delays revenue significantly",
        avoidance: "Start SSA applications immediately upon client referral. Don't count on revenue until approved."
      },
      {
        id: "fee-structure",
        title: "Fee Revenue Limitations",
        severity: "high",
        description: "Monthly management fees are typically $50-100 per client—volume is required for sustainability",
        impact: "You need 25-40+ clients to generate sustainable full-time income",
        avoidance: "Plan for slow client acquisition. May need part-time income for 12-18 months."
      },
      {
        id: "audit-liability",
        title: "Financial Audit Liability",
        severity: "medium",
        description: "Money managers face strict documentation requirements and potential personal liability",
        impact: "Errors can result in personal liability and loss of bonding",
        avoidance: "Use professional money management software. Maintain meticulous records. Get regular audits."
      }
    ],
    ttsScript: "Financial pitfalls for Money Manager providers. First, bonding and insurance cost 5 to 8 thousand before you can serve clients. Second, SSA representative payee approval takes 2 to 4 months per individual. Third, monthly fees of 50 to 100 dollars per client mean you need 25 to 40 clients for full-time income. Finally, maintain meticulous records—errors create personal liability."
  },
  "medical-transport": {
    pitfalls: [
      {
        id: "vehicle-costs",
        title: "Vehicle Acquisition and Maintenance",
        severity: "critical",
        description: "Wheelchair-accessible vehicles cost $40-60K; regular maintenance is mandatory",
        impact: "Vehicle costs can consume 40-50% of gross revenue",
        avoidance: "Consider used vehicles with DOT compliance. Budget $500/month/vehicle for maintenance."
      },
      {
        id: "insurance-burden",
        title: "Commercial Auto Insurance",
        severity: "critical",
        description: "Commercial auto insurance for passenger transport runs $600-1,000/month per vehicle",
        impact: "Insurance alone can be $7,200-12,000 annually per vehicle",
        avoidance: "Get insurance quotes before purchasing vehicles. Shop multiple carriers."
      },
      {
        id: "mco-contract-delays",
        title: "MCO Contract Timeline",
        severity: "high",
        description: "MCO transportation contracts require credentialing, vehicle inspections, and rate negotiations",
        impact: "Contract process takes 4-8 months; no trips without contracts",
        avoidance: "Start MCO applications immediately after PUCO authority. Have vehicles ready for inspection."
      },
      {
        id: "trip-volume",
        title: "Trip Volume Unpredictability",
        severity: "high",
        description: "Trip volume varies by day, season, and MCO authorization patterns",
        impact: "Some days may have 2 trips; others may have 10—revenue is unpredictable",
        avoidance: "Contract with multiple MCOs. Don't scale fleet until volume is consistent."
      }
    ],
    ttsScript: "Financial pitfalls for Medical Transportation providers. First, wheelchair-accessible vehicles cost 40 to 60 thousand each. Second, commercial auto insurance runs 600 to 1,000 dollars monthly per vehicle. Third, MCO contracts take 4 to 8 months—no trips without contracts. Finally, trip volume is unpredictable—contract with multiple MCOs before scaling."
  },
  "adult-day": {
    pitfalls: [
      {
        id: "facility-buildout",
        title: "Facility Build-Out Costs",
        severity: "critical",
        description: "Adult day centers require commercial space with accessibility, fire safety, and program areas",
        impact: "Build-out costs commonly exceed $50-100K beyond lease deposits",
        avoidance: "Get contractor estimates before signing lease. Budget $75-125K for facility preparation."
      },
      {
        id: "enrollment-rampup",
        title: "Slow Enrollment Growth",
        severity: "critical",
        description: "Adult day enrollment builds through reputation—expect 12-18 months to reach capacity",
        impact: "Fixed costs remain high while enrollment gradually increases",
        avoidance: "Plan for 40% capacity in year one. Have marketing strategy for family/guardian referrals."
      },
      {
        id: "staffing-ratios",
        title: "Staffing Ratio Requirements",
        severity: "high",
        description: "Adult day centers must maintain specific staff-to-participant ratios regardless of daily attendance",
        impact: "Low-attendance days still require minimum staffing—costs remain fixed",
        avoidance: "Understand ratio requirements. Schedule flexible staff for variable attendance."
      },
      {
        id: "meal-program",
        title: "Meal Service Costs",
        severity: "medium",
        description: "Adult day centers often provide meals—food service adds complexity and cost",
        impact: "Meal costs can run $5-10 per participant per day; dietary restrictions add more",
        avoidance: "Budget $7-12 per participant daily for meals. Consider catering vs. in-house kitchen."
      }
    ],
    ttsScript: "Financial pitfalls for Adult Day Services. First, facility build-out commonly exceeds 75 to 125 thousand beyond lease costs. Second, enrollment builds slowly—plan for 40 percent capacity in year one. Third, staffing ratios must be maintained regardless of daily attendance. Finally, meal service costs 7 to 12 dollars per participant daily."
  },
  "vocational-hab": {
    pitfalls: [
      {
        id: "employer-instability",
        title: "Employer Partnership Loss",
        severity: "critical",
        description: "Community job sites can close, restructure, or end supported employment partnerships without warning, displacing participants",
        impact: "Losing a major employer partner can affect 3-5 participants simultaneously, requiring emergency job development while revenue drops",
        avoidance: "Maintain 3x more employer partnerships than active placements require. Document all site-specific accommodations so transitions are faster."
      },
      {
        id: "transportation-costs",
        title: "Job Coach Transportation Burden",
        severity: "high",
        description: "Community-based model requires significant staff travel between dispersed job sites across counties",
        impact: "Mileage reimbursement can consume 10-15% of program revenue; vehicle insurance adds another 3-5%",
        avoidance: "Cluster job sites geographically when possible. Budget IRS mileage rates for all coaches and require daily mileage logs for accurate cost tracking."
      },
      {
        id: "outcomes-pressure",
        title: "Low Placement Rate Risk",
        severity: "high",
        description: "DODD and county boards track competitive integrated employment outcomes—low rates directly reduce referrals",
        impact: "Falling below 50% placement rate can trigger corrective action plans and loss of referral priority status",
        avoidance: "Track and report employment outcomes monthly. Address participant barriers early with job readiness assessments. Invest in discovery process quality."
      },
      {
        id: "benefits-fear",
        title: "Participant Benefits Anxiety",
        severity: "medium",
        description: "Participants and families may refuse competitive employment fearing loss of SSI/SSDI benefits, Medicaid, or housing subsidies",
        impact: "Reduced placements and billable hours despite available job opportunities; undercuts program reputation with SSAs",
        avoidance: "Provide benefits counseling (CWIC) to every participant and family before job development begins. Show them how Ticket to Work and PASS plans protect benefits."
      },
      {
        id: "ood-rate-mismatch",
        title: "OOD Reimbursement Rate Gaps",
        severity: "high",
        description: "Opportunities for Ohioans with Disabilities rates for discovery, job development, and job coaching may not cover fully-loaded labor costs",
        impact: "Running vocational discovery at a loss for months before realizing the rate doesn't cover wages + benefits + mileage",
        avoidance: "Map every service code's reimbursement rate against your fully-loaded labor cost before launching. Negotiate rate adjustments when possible."
      }
    ],
    ttsScript: "Financial pitfalls for Vocational Habilitation. First, employer partnerships can dissolve without warning—always maintain 3 times more sites than you need. Second, job coach transportation costs eat 10 to 15 percent of revenue—cluster job sites and track mileage carefully. Third, low employment placement rates below 50 percent trigger corrective action and reduced referrals. Fourth, participants may refuse competitive work due to benefits anxiety—invest in CWIC-certified benefits counseling. Fifth, OOD reimbursement rates may not cover your fully-loaded labor costs—map every service code against actual expenses before launching."
  }
};

// Provider-specific pre-launch checklist
export const PROVIDER_CHECKLISTS: Record<ServiceProviderTypeId, string[]> = {
  "group-home": [
    "Calculate 4-6 months staffing costs for 24/7 coverage",
    "Budget for property modifications (fire safety, accessibility)",
    "Get fire marshal pre-approval before property commitment",
    "Research zoning requirements in target neighborhoods",
    "Plan for 50% census during first 6 months",
    "Obtain workers' compensation quotes for residential staff",
    "Budget $1,000-1,200/month for utilities and maintenance",
    "Secure referral commitments from County Boards before opening"
  ],
  "icf": [
    "Plan for 12 months operating expenses before certification",
    "Budget for Life Safety Code compliance ($75K minimum)",
    "Hire ICF billing consultant before opening",
    "Calculate clinical staffing costs (24/7 nursing)",
    "Start CMS certification process 12+ months before target",
    "Get cost report preparation assistance lined up",
    "Build relationships with hospitals for medical oversight",
    "Reserve funds for annual cost report settlements"
  ],
  "shared-living": [
    "Calculate daily rate margin after caregiver compensation",
    "Budget for potential home accessibility modifications",
    "Identify 2-3 backup host families before first placement",
    "Plan 15-20 hours monthly per placement for monitoring",
    "Understand caregiver training requirements and costs",
    "Create caregiver recruitment budget",
    "Reserve funds for emergency placement situations",
    "Budget for caregiver background checks and certifications"
  ],
  "independent": [
    "Set aside 25-30% of projected income for taxes",
    "Budget $500-1,000 monthly for health insurance",
    "Calculate minimum clients needed for sustainability (typically 5+)",
    "Reserve 5-10 hours weekly for administrative tasks",
    "Budget for certification and training costs",
    "Plan for 60-90 day payment gap on first clients",
    "Consider billing software or fiscal intermediary costs",
    "Save 2-3 months personal expenses before leaving W-2 job"
  ],
  "agency-nonmed": [
    "Calculate 3-4 months payroll reserve",
    "Add 18% to all wage costs for employer taxes",
    "Get workers' compensation quotes before setting rates",
    "Budget $50-150/month for EVV software",
    "Research MCO enrollment timelines in your counties",
    "Plan for insurance premiums (often paid quarterly)",
    "Budget for initial DSP training and certifications",
    "Reserve funds for unexpected credentialing delays"
  ],
  "home-health": [
    "Start ODH application 6+ months before planned launch",
    "Submit MCO applications simultaneously with ODH",
    "Budget $5,000-15,000 for professional liability insurance",
    "Factor 15-25% non-billable supervision time into staffing",
    "Complete CAQH enrollment for all clinical staff",
    "Plan for clinical equipment and supply costs",
    "Budget for EMR/documentation system",
    "Reserve capital for 4-6 months during licensure process"
  ],
  "youth-housing": [
    "Build PCSA relationships 12+ months before opening",
    "Budget for licensed clinical staff ($80-120K annually)",
    "Plan $15-25K for accreditation process",
    "Expect 50% average occupancy in year one",
    "Reserve funds for trauma-informed care training",
    "Budget for therapeutic programming materials",
    "Plan for family engagement activities and costs",
    "Consider hiring staff with existing PCSA connections"
  ],
  "money-manager": [
    "Budget $5-8K for bonding and fiduciary insurance",
    "Plan for 2-4 month SSA approval timeline per client",
    "Calculate clients needed for sustainability (25-40+)",
    "Budget for money management software",
    "Maintain records for regular audits",
    "Plan for slow client acquisition (12-18 months)",
    "Consider part-time income during ramp-up",
    "Reserve funds for continuing education requirements"
  ],
  "medical-transport": [
    "Budget $40-60K per wheelchair-accessible vehicle",
    "Plan $600-1,000/month per vehicle for insurance",
    "Start MCO applications immediately after PUCO authority",
    "Budget $500/month/vehicle for maintenance",
    "Plan for 4-8 month contract timeline",
    "Get driver background checks and certifications",
    "Budget for GPS tracking and dispatch software",
    "Don't scale fleet until volume is consistent"
  ],
  "adult-day": [
    "Budget $75-125K for facility build-out",
    "Plan for 40% capacity in year one",
    "Understand staffing ratio requirements",
    "Budget $7-12 per participant daily for meals",
    "Get contractor estimates before lease signing",
    "Plan activities programming budget",
    "Reserve funds for ODH licensing timeline",
    "Budget for accessible transportation if offered"
  ],
  "vocational-hab": [
    "Build employer partnerships before enrolling participants",
    "Budget mileage reimbursement for all job coaches",
    "Plan for 3-month revenue ramp during enrollment build",
    "Obtain vehicle insurance for staff traveling to job sites",
    "Budget for vocational assessment tools and materials",
    "Reserve funds for DODD certification timeline",
    "Plan benefits counseling training for at least one staff",
    "Track employment outcomes from day one for reporting"
  ]
};

// Provider-specific savings goals
export const PROVIDER_SAVINGS_GOALS: Record<ServiceProviderTypeId, {
  applicationFees: number;
  licensingCosts: number;
  insuranceDeposit: number;
  operatingReserve: number;
  equipmentCosts: number;
  marketingBudget: number;
  description: string;
}> = {
  "group-home": {
    applicationFees: 3500,
    licensingCosts: 5000,
    insuranceDeposit: 8000,
    operatingReserve: 100000,
    equipmentCosts: 25000,
    marketingBudget: 3000,
    description: "Group homes require significant capital for property, 24/7 staffing, and operating reserves"
  },
  "icf": {
    applicationFees: 5000,
    licensingCosts: 15000,
    insuranceDeposit: 15000,
    operatingReserve: 200000,
    equipmentCosts: 50000,
    marketingBudget: 5000,
    description: "ICFs have the highest capital requirements due to facility, clinical staffing, and extended certification timelines"
  },
  "shared-living": {
    applicationFees: 1500,
    licensingCosts: 2000,
    insuranceDeposit: 3000,
    operatingReserve: 15000,
    equipmentCosts: 5000,
    marketingBudget: 2000,
    description: "Shared Living has lower startup costs but requires reserves for caregiver support and potential modifications"
  },
  "independent": {
    applicationFees: 800,
    licensingCosts: 1500,
    insuranceDeposit: 2000,
    operatingReserve: 8000,
    equipmentCosts: 1500,
    marketingBudget: 1000,
    description: "Independent Providers have minimal startup costs but need reserves for the payment gap and personal expenses"
  },
  "agency-nonmed": {
    applicationFees: 2500,
    licensingCosts: 3500,
    insuranceDeposit: 5000,
    operatingReserve: 60000,
    equipmentCosts: 8000,
    marketingBudget: 3000,
    description: "Agency providers need substantial reserves for payroll during the 60-90 day payment gap"
  },
  "home-health": {
    applicationFees: 4000,
    licensingCosts: 8000,
    insuranceDeposit: 12000,
    operatingReserve: 80000,
    equipmentCosts: 15000,
    marketingBudget: 4000,
    description: "Home Health requires ODH licensure costs, clinical equipment, and reserves during credentialing"
  },
  "youth-housing": {
    applicationFees: 3000,
    licensingCosts: 20000,
    insuranceDeposit: 10000,
    operatingReserve: 120000,
    equipmentCosts: 20000,
    marketingBudget: 3000,
    description: "Youth Housing has high accreditation costs and requires substantial reserves for variable placements"
  },
  "money-manager": {
    applicationFees: 500,
    licensingCosts: 2000,
    insuranceDeposit: 5000,
    operatingReserve: 10000,
    equipmentCosts: 2000,
    marketingBudget: 1500,
    description: "Money Managers need bonding, insurance, and reserves during slow client acquisition period"
  },
  "medical-transport": {
    applicationFees: 2000,
    licensingCosts: 3000,
    insuranceDeposit: 15000,
    operatingReserve: 50000,
    equipmentCosts: 80000,
    marketingBudget: 2000,
    description: "NEMT requires substantial capital for vehicles, insurance, and reserves during MCO contract process"
  },
  "adult-day": {
    applicationFees: 2500,
    licensingCosts: 5000,
    insuranceDeposit: 8000,
    operatingReserve: 80000,
    equipmentCosts: 75000,
    marketingBudget: 5000,
    description: "Adult Day Services have high facility build-out costs and need reserves during slow enrollment growth"
  },
  "vocational-hab": {
    applicationFees: 1500,
    licensingCosts: 2500,
    insuranceDeposit: 4000,
    operatingReserve: 30000,
    equipmentCosts: 5000,
    marketingBudget: 2000,
    description: "Vocational Hab has low facility costs for community-based models but needs reserves for transportation and employer development"
  }
};

// Provider-specific alternative funding scenarios
export const PROVIDER_FUNDING_SCENARIOS: Record<ServiceProviderTypeId, Array<{
  title: string;
  situation: string;
  approach: string;
  outcome: string;
  lessons: string[];
  fundingMix: { source: string; amount: number; percentage: number }[];
}>> = {
  "group-home": [
    {
      title: "The Property-First Planner",
      situation: "David worked as a group home manager for 10 years before deciding to open his own. He had $50,000 saved and excellent credit (750).",
      approach: "He partnered with a real estate investor who purchased a compliant property. David secured an SBA loan for operating capital and used savings for modifications.",
      outcome: "Launched with $180,000 total: $50K savings, $80K SBA loan, $50K investor property. Full census in 10 months.",
      lessons: [
        "Real estate partnerships reduce capital needs",
        "Property compliance is non-negotiable—budget for it",
        "24/7 staffing costs require substantial reserves",
        "County Board relationships accelerated referrals"
      ],
      fundingMix: [
        { source: "Personal Savings", amount: 50000, percentage: 28 },
        { source: "SBA Loan", amount: 80000, percentage: 44 },
        { source: "Investor Partnership", amount: 50000, percentage: 28 }
      ]
    }
  ],
  "icf": [
    {
      title: "The Healthcare Partnership",
      situation: "A nursing home administrator wanted to open an ICF but lacked the $300K+ needed. She had 15 years experience and strong industry relationships.",
      approach: "Formed partnership with healthcare investment group. Combined her expertise with their capital. SBA loan covered working capital.",
      outcome: "Launched 16-bed ICF with $450K total funding. Profitable after 20 months.",
      lessons: [
        "ICF expertise is valuable to investors",
        "Extended certification timeline requires patient capital",
        "Healthcare partnerships provide referral networks",
        "Cost report expertise is essential from day one"
      ],
      fundingMix: [
        { source: "Personal Savings", amount: 50000, percentage: 11 },
        { source: "Healthcare Investors", amount: 300000, percentage: 67 },
        { source: "SBA Loan", amount: 100000, percentage: 22 }
      ]
    }
  ],
  "shared-living": [
    {
      title: "The Host Family Transition",
      situation: "Lisa was an experienced foster parent who wanted to formalize her role as a Shared Living provider. She had $15,000 saved and a suitable home.",
      approach: "Used savings for certifications and insurance. CDFI microloan covered home modifications. Started with one individual she already knew.",
      outcome: "Launched with $35,000 total. Profitable within 4 months. Added second placement at month 8.",
      lessons: [
        "Existing relationships accelerate first placement",
        "Home modifications often required even for 'suitable' homes",
        "Daily rate math must account for all your time",
        "Backup host family relationships are essential"
      ],
      fundingMix: [
        { source: "Personal Savings", amount: 15000, percentage: 43 },
        { source: "CDFI Microloan", amount: 15000, percentage: 43 },
        { source: "Family Support", amount: 5000, percentage: 14 }
      ]
    }
  ],
  "independent": [
    {
      title: "The Part-Time Transition",
      situation: "Angela worked full-time as a DSP while building her Independent Provider certification on the side. She had $8,000 saved.",
      approach: "Kept W-2 job while completing certification. Started with 2 clients on weekends. Transitioned to full-time when client base reached 5.",
      outcome: "Smooth transition with minimal financial stress. Full client load within 6 months of going independent.",
      lessons: [
        "Maintaining income during transition reduces risk",
        "Build client base before leaving stable employment",
        "Self-employment taxes require disciplined savings",
        "Health insurance costs must be factored into sustainability"
      ],
      fundingMix: [
        { source: "Personal Savings", amount: 8000, percentage: 100 },
        { source: "Continued W-2 Income", amount: 0, percentage: 0 }
      ]
    }
  ],
  "agency-nonmed": [
    {
      title: "The Careful Planner",
      situation: "Maria saved for 2 years while working as a DSP supervisor. She had $80,000 saved and good credit.",
      approach: "Combined savings with SBA Microloan. Started with 3 clients and 2 part-time DSPs. Maintained lean operations.",
      outcome: "Launched with $115,000 total. Profitable after 8 months. Now serves 12 clients with 8 staff.",
      lessons: [
        "Patient preparation pays off",
        "Starting small reduces risk and stress",
        "3-4 months payroll reserve is essential",
        "Lean operations allow survival during growth"
      ],
      fundingMix: [
        { source: "Personal Savings", amount: 80000, percentage: 70 },
        { source: "SBA Microloan", amount: 35000, percentage: 30 }
      ]
    }
  ],
  "home-health": [
    {
      title: "The Clinical Expert",
      situation: "Patricia worked as a home health RN for 12 years. She had $60,000 saved, established MCO relationships, and nursing network.",
      approach: "Leveraged existing MCO relationships. Started ODH process early. Used CDFI loan for equipment and operating capital.",
      outcome: "Licensed and billing within 5 months. Profitable within 8 months due to faster MCO payments.",
      lessons: [
        "Industry relationships accelerate credentialing",
        "MCO payments are faster than waiver services",
        "Clinical network provides immediate staffing options",
        "Per-visit staffing manages cash flow during growth"
      ],
      fundingMix: [
        { source: "Personal Savings", amount: 60000, percentage: 55 },
        { source: "CDFI Loan", amount: 50000, percentage: 45 }
      ]
    }
  ],
  "youth-housing": [
    {
      title: "The PCSA Insider",
      situation: "A former PCSA caseworker with 8 years experience wanted to open youth housing. Had $40,000 saved and strong county relationships.",
      approach: "Built on existing PCSA relationships. Secured commitment for 3 referrals before certification. Combined savings with family investment and CDFI loan.",
      outcome: "First placement within 2 weeks of certification. 80% occupancy by month 6.",
      lessons: [
        "PCSA relationships are everything in youth housing",
        "Referral commitments before opening reduce risk",
        "Therapeutic staffing costs are substantial",
        "Accreditation should start immediately"
      ],
      fundingMix: [
        { source: "Personal Savings", amount: 40000, percentage: 36 },
        { source: "Family Investment", amount: 35000, percentage: 32 },
        { source: "CDFI Loan", amount: 35000, percentage: 32 }
      ]
    }
  ],
  "money-manager": [
    {
      title: "The Gradual Builder",
      situation: "A social worker wanted to transition to money management. Had $12,000 saved and existing relationships with DD families.",
      approach: "Started part-time while maintaining social work job. Built client base through existing relationships. Transitioned full-time at 20 clients.",
      outcome: "Smooth 18-month transition. Now manages for 35 individuals with sustainable income.",
      lessons: [
        "Bonding and insurance required before first client",
        "SSA approval timeline delays revenue significantly",
        "Client acquisition is slower than expected",
        "Maintaining income during transition is essential"
      ],
      fundingMix: [
        { source: "Personal Savings", amount: 12000, percentage: 100 },
        { source: "Part-time Income", amount: 0, percentage: 0 }
      ]
    }
  ],
  "medical-transport": [
    {
      title: "The Fleet Builder",
      situation: "Former NEMT driver saved $75,000 over 2 years. Had excellent driving record and MCO relationships.",
      approach: "Purchased 2 used wheelchair-accessible vehicles outright. Obtained PUCO authority and MCO contracts before launch.",
      outcome: "Started with 3 steady hospital discharge contracts. Profitable within 5 months. Now operates 5 vehicles.",
      lessons: [
        "Buying vehicles outright reduces monthly burden",
        "MCO relationships accelerate contract process",
        "Start with fewer vehicles than you think you need",
        "Hospital discharge programs provide steady volume"
      ],
      fundingMix: [
        { source: "Personal Savings", amount: 75000, percentage: 68 },
        { source: "Equipment Loan", amount: 35000, percentage: 32 }
      ]
    }
  ],
  "adult-day": [
    {
      title: "The Facility Planner",
      situation: "Experienced activities director saved $100,000 over 3 years. Found commercial space in accessible location.",
      approach: "Negotiated tenant improvements with landlord. Used SBA loan for remaining build-out. Established MCO contracts before opening.",
      outcome: "60% capacity within 12 months. Profitable at month 14.",
      lessons: [
        "Location and accessibility are critical",
        "Tenant improvements can reduce capital needs",
        "Build-out costs always exceed estimates",
        "Enrollment builds slowly—patience required"
      ],
      fundingMix: [
        { source: "Personal Savings", amount: 100000, percentage: 57 },
        { source: "SBA Loan", amount: 75000, percentage: 43 }
      ]
    }
  ],
  "vocational-hab": [
    {
      title: "The Community-Based Startup",
      situation: "Former job coach saved $40K over 3 years and built employer partnerships across 4 industries before launching. She had CESP certification and strong OOD relationships.",
      approach: "Used personal savings for startup costs and vehicle insurance. Community-based model eliminated facility lease. Secured OOD partnership for initial referrals and a small business grant for assessment tools.",
      outcome: "Enrolled 12 participants within 8 months. Profitable at month 5 due to low overhead. 70% competitive employment placement rate in year one.",
      lessons: [
        "Community-based model eliminates facility costs — your biggest advantage",
        "Employer partnerships must be established before enrolling participants",
        "Transportation and mileage is the main variable cost — budget generously",
        "Employment outcomes drive referral volume — track from day one",
        "CESP or CRC certification differentiates you from competitors"
      ],
      fundingMix: [
        { source: "Personal Savings", amount: 40000, percentage: 80 },
        { source: "Small Business Grant", amount: 10000, percentage: 20 }
      ]
    },
    {
      title: "The School District Pipeline",
      situation: "A special education teacher with 10 years of transition experience saved $25K and built relationships with 3 school districts before opening a Voc-Hab agency.",
      approach: "Leveraged school transition coordinator relationships for immediate referrals. Started with transition-age youth (18-22) and expanded to adult services. Used CDFI microloan for vehicles and assessment tools.",
      outcome: "8 participants enrolled at launch from existing school relationships. Full capacity of 20 by month 10. Sustainable revenue from day 3.",
      lessons: [
        "School district relationships provide the fastest referral pipeline",
        "Transition-age youth are an underserved population with high demand",
        "Benefits counseling (CWIC) training pays for itself in placement rates",
        "Dual OOD and Medicaid waiver funding creates revenue stability"
      ],
      fundingMix: [
        { source: "Personal Savings", amount: 25000, percentage: 56 },
        { source: "CDFI Microloan", amount: 15000, percentage: 33 },
        { source: "County Board Startup Grant", amount: 5000, percentage: 11 }
      ]
    }
  ]
};
