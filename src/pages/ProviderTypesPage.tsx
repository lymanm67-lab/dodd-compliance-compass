import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { Link } from "react-router-dom";
import { MCOEnrollmentTracker } from "@/components/MCOEnrollmentTracker";
import { ProviderTypeQuiz } from "@/components/ProviderTypeQuiz";
import { ProviderComparisonPDF } from "@/components/ProviderComparisonPDF";
import { FundingAuditPDF } from "@/components/FundingAuditPDF";
import { StartupCostCalculator } from "@/components/StartupCostCalculator";
import { YouthHousingProviders } from "@/components/YouthHousingProviders";
import { TextToSpeech } from "@/components/TextToSpeech";
import { RapbackARCSGuide } from "@/components/RapbackARCSGuide";
import { MoneyManagerServices } from "@/components/MoneyManagerServices";
import { BuckeyeHCBSTraining } from "@/components/BuckeyeHCBSTraining";
import { HomeHealthScenarios } from "@/components/HomeHealthScenarios";
import { DemoModeBanner } from "@/components/DemoModeBanner";
import { useDemo } from "@/contexts/DemoContext";
import { demoProviderProfile, demoMCOEnrollmentProgress, demoStartupCostScenario } from "@/data/demoProviderData";
import { toast } from "sonner";
import {
  Home,
  Building2,
  User,
  Users,
  Heart,
  DollarSign,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  FileText,
  Phone,
  Globe,
  Shield,
  Clock,
  Star,
  Briefcase,
  MapPin,
  HelpCircle,
  Wallet,
  CreditCard,
  Building,
  UserCheck,
  Scale,
  AlertTriangle,
  BookOpen,
  Target,
  Info,
  Table,
  Volume2,
  Stethoscope,
  Car,
  Sun,
  FlaskConical,
  Sparkles
} from "lucide-react";

// Provider Types Data with distinct colors
const providerTypes = [
  {
    id: "group-home",
    name: "Group Homes",
    icon: Home,
    shortDescription: "Licensed residential settings for 4-8 individuals with 24/7 staff support",
    color: "hsl(221,83%,53%)",
    bgColor: "bg-[hsl(221,83%,53%)]/10",
    borderColor: "border-[hsl(221,83%,53%)]/40",
    headerBg: "bg-[hsl(221,83%,53%)]",
    overview: "Group homes are licensed residential facilities where 4-8 individuals with developmental disabilities live together with round-the-clock staff support. They provide a structured environment while promoting independence and community integration.",
    requirements: [
      "DODD certification as Residential Services provider",
      "Licensed home meeting fire, safety, and accessibility codes",
      "24/7 staffing with proper DSP ratios (typically 1:4 or 1:6)",
      "Administrator with required DODD training",
      "Medication administration certified staff",
      "Background checks (BCI/FBI) for all employees"
    ],
    services: [
      "Homemaker/Personal Care",
      "Supported Living",
      "Residential Services",
      "Community Integration",
      "Transportation"
    ],
    pros: [
      "Predictable monthly revenue",
      "Economies of scale for staffing",
      "Strong demand in most Ohio counties",
      "Can specialize (behavioral, medical, etc.)"
    ],
    cons: [
      "High startup costs ($150K-$500K+)",
      "Complex licensing requirements",
      "24/7 staffing challenges",
      "Property maintenance costs"
    ],
    averageRevenue: "$8,000 - $15,000 per individual/month",
    startupCost: "$150,000 - $500,000+",
    waivers: ["Individual Options (IO)", "Level One"],
    clientTips: [
      "Work with County Boards on placement needs—they maintain waitlists",
      "Specialize in high-need populations (behavioral, medical) for faster referrals",
      "Build relationships with ICF facilities transitioning individuals to community",
      "Partner with hospitals for discharge planning referrals",
      "Maintain excellent survey results—SSAs check provider history"
    ]
  },
  {
    id: "icf",
    name: "Intermediate Care Facilities (ICF)",
    icon: Building2,
    shortDescription: "Medicaid-certified facilities for individuals requiring intensive care and supervision",
    color: "hsl(142,71%,45%)",
    bgColor: "bg-[hsl(142,71%,45%)]/10",
    borderColor: "border-[hsl(142,71%,45%)]/40",
    headerBg: "bg-[hsl(142,71%,45%)]",
    overview: "ICF/IID (Intermediate Care Facilities for Individuals with Intellectual Disabilities) are Medicaid-certified facilities that provide comprehensive health and habilitation services. They serve individuals who require more intensive supervision and medical care than typical community settings.",
    requirements: [
      "Federal ICF/IID certification",
      "Ohio Department of Health licensure",
      "Qualified Intellectual Disabilities Professional (QIDP) on staff",
      "Active Treatment program documentation",
      "Stringent health and safety standards",
      "Higher staffing ratios than group homes"
    ],
    services: [
      "24-hour nursing care",
      "Active Treatment programs",
      "Behavioral supports",
      "Medical management",
      "Habilitation services",
      "Therapy services"
    ],
    pros: [
      "Higher reimbursement rates",
      "Stable Medicaid funding",
      "Serves high-need individuals",
      "Can include medical/nursing care"
    ],
    cons: [
      "Extensive federal regulations",
      "Higher staffing requirements",
      "Annual federal surveys",
      "Moving away from ICF model nationally"
    ],
    averageRevenue: "$12,000 - $25,000 per individual/month",
    startupCost: "$500,000 - $2,000,000+",
    waivers: ["ICF Medicaid funding (not waiver-based)"],
    clientTips: [
      "ICFs often have long-term residents—focus on quality care for retention",
      "Build relationships with hospital systems for medical-complexity referrals",
      "Connect with families seeking 24-hour nursing care options",
      "Work with state agencies on crisis placement needs",
      "Demonstrate Active Treatment outcomes to maintain referral relationships"
    ]
  },
  {
    id: "shared-living",
    name: "Shared Living",
    icon: Heart,
    shortDescription: "Family-style living where individuals live in a caregiver's home",
    color: "hsl(24,95%,53%)",
    bgColor: "bg-[hsl(24,95%,53%)]/10",
    borderColor: "border-[hsl(24,95%,53%)]/40",
    headerBg: "bg-[hsl(24,95%,53%)]",
    overview: "Shared Living, also called Adult Family Living, places individuals with developmental disabilities in the home of a trained caregiver. The caregiver provides a family-like environment with personal care, supervision, and support services.",
    requirements: [
      "Shared Living provider certification from DODD",
      "Home study and background checks",
      "40-hour pre-service training",
      "Annual training requirements",
      "Safe, accessible living space",
      "No more than 2 individuals per home (typically)"
    ],
    services: [
      "Personal care assistance",
      "Meal preparation",
      "Medication management",
      "Transportation",
      "Community integration",
      "24/7 supervision"
    ],
    pros: [
      "Low startup costs",
      "Work from home",
      "Personal, family-like environment",
      "Less regulatory burden than group homes"
    ],
    cons: [
      "Lower overall revenue",
      "Limited to 1-2 individuals",
      "Personal home becomes workplace",
      "Limited time off without respite"
    ],
    averageRevenue: "$3,000 - $5,000 per individual/month",
    startupCost: "$5,000 - $20,000",
    waivers: ["Individual Options (IO)", "Level One", "SELF"],
    clientTips: [
      "Families often prefer Shared Living for personalized, home-like settings",
      "Attend SSA meetings to introduce yourself and your home environment",
      "Consider specializing (e.g., female-only, sensory-friendly)",
      "Ask current individual's family for referrals—word of mouth is powerful",
      "Be flexible on compatibility visits—fit matters in Shared Living"
    ]
  },
  {
    id: "independent-provider",
    name: "Independent Providers",
    icon: User,
    shortDescription: "Self-employed individuals providing direct services to people with DD",
    color: "hsl(280,65%,60%)",
    bgColor: "bg-[hsl(280,65%,60%)]/10",
    borderColor: "border-[hsl(280,65%,60%)]/40",
    headerBg: "bg-[hsl(280,65%,60%)]",
    overview: "Independent Providers are self-employed individuals who contract directly with individuals/families or through DODD to provide services. They work one-on-one with people with developmental disabilities, often in the person's home or community.",
    requirements: [
      "DODD Independent Provider certification",
      "Background checks (BCI/FBI)",
      "First Aid/CPR certification",
      "Service-specific training requirements",
      "Business registration (sole proprietor/LLC)",
      "Professional liability insurance recommended"
    ],
    services: [
      "Homemaker/Personal Care (HPC)",
      "Community Integration",
      "Transportation",
      "Remote Support",
      "Career Planning",
      "Non-Medical Transportation"
    ],
    pros: [
      "Minimal startup costs",
      "Flexible schedule",
      "Direct relationships with individuals",
      "Can work for multiple families"
    ],
    cons: [
      "Income varies month to month",
      "No employee benefits",
      "Self-employment taxes",
      "Must find own clients"
    ],
    averageRevenue: "$2,000 - $6,000/month (varies by hours)",
    startupCost: "$500 - $2,000",
    waivers: ["All Ohio DD waivers", "SELF-directed services"],
    clientTips: [
      "Register on DODD's provider directory—families search there",
      "Network with other Independent Providers for overflow referrals",
      "Target SELF waiver families who choose their own providers",
      "Build relationships with SSAs—ask to be on their referral lists",
      "Excellent reliability builds word-of-mouth referrals quickly"
    ]
  },
  {
    id: "agency-provider",
    name: "Agency Providers",
    icon: Building,
    shortDescription: "Organizations employing staff to deliver DD services across multiple programs",
    color: "hsl(340,75%,55%)",
    bgColor: "bg-[hsl(340,75%,55%)]/10",
    borderColor: "border-[hsl(340,75%,55%)]/40",
    headerBg: "bg-[hsl(340,75%,55%)]",
    overview: "Agency Providers are organizations that employ Direct Support Professionals (DSPs) and other staff to deliver a range of developmental disabilities services. They can offer multiple service types and serve many individuals across various settings.",
    requirements: [
      "DODD agency certification",
      "Business entity (LLC, nonprofit, etc.)",
      "Administrative infrastructure",
      "HR/payroll systems",
      "Quality management program",
      "Multiple certified staff"
    ],
    services: [
      "Adult Day Services",
      "Vocational Habilitation",
      "Non-Medical Transportation",
      "Homemaker/Personal Care",
      "Community Integration",
      "Supported Employment"
    ],
    pros: [
      "Scalable business model",
      "Diverse revenue streams",
      "Can serve many individuals",
      "Professional infrastructure"
    ],
    cons: [
      "Higher overhead costs",
      "Complex HR/payroll requirements",
      "More regulatory oversight",
      "Staffing recruitment challenges"
    ],
    averageRevenue: "$100,000 - $5,000,000+ annually",
    startupCost: "$25,000 - $100,000+",
    waivers: ["Individual Options (IO)", "Level One", "SELF"],
    clientTips: [
      "Enroll with all MCOs to maximize referral sources",
      "Offer services other agencies don't (nights, weekends, specialized)",
      "Build strong SSA relationships across multiple counties",
      "Contract with school districts for transition-age youth",
      "Develop employer partnerships for Supported Employment referrals"
    ]
  },
  {
    id: "youth-housing",
    name: "Youth Housing Programs",
    icon: Users,
    shortDescription: "Transitional and independent living programs for youth aging out of foster care",
    color: "hsl(174,72%,40%)",
    bgColor: "bg-[hsl(174,72%,40%)]/10",
    borderColor: "border-[hsl(174,72%,40%)]/40",
    headerBg: "bg-[hsl(174,72%,40%)]",
    overview: "Youth Housing Programs serve young adults (typically ages 18-24) who are aging out of the foster care system or have developmental disabilities. These programs provide transitional housing, independent living skills training, and support services through programs like Bridges, ILOH (Independent Living Ohio Housing), and OHTF (Ohio Housing Trust Fund).",
    requirements: [
      "ODJFS or DODD certification depending on program",
      "Safe, accessible housing meeting HUD standards",
      "Case management and life skills curriculum",
      "24/7 on-call support availability",
      "Partnerships with PCSA (Public Children Services Agency)",
      "Background checks for all staff"
    ],
    services: [
      "Transitional Housing",
      "Independent Living Skills Training",
      "Financial Literacy Education",
      "Employment Readiness",
      "Education Support",
      "Case Management",
      "Mental Health Connections"
    ],
    pros: [
      "Critical community need with growing demand",
      "Multiple funding streams available",
      "Meaningful impact on young lives",
      "County Board and PCSA referral pipelines"
    ],
    cons: [
      "Complex multi-agency coordination",
      "Population can have high support needs",
      "Funding varies by county availability",
      "Requires trauma-informed approach"
    ],
    averageRevenue: "$2,500 - $5,000 per youth/month",
    startupCost: "$141,000 - $314,000",
    waivers: ["Bridges", "ILOH", "OHTF", "County Board Funding"],
    clientTips: [
      "Build strong PCSA (Children Services) relationships in each county",
      "Connect with Bridges program coordinators for direct referrals",
      "Partner with school districts for transition planning referrals",
      "Attend foster care Independent Living events to network",
      "Work with County Boards on dual-eligible youth (DD + foster care)",
      "Develop relationships with juvenile courts for OHTF referrals"
    ]
  },
  {
    id: "home-healthcare",
    name: "Home Health & Home Care",
    icon: Heart,
    shortDescription: "Licensed home health agencies and non-medical home care providing HCBS services",
    color: "hsl(350,80%,50%)",
    bgColor: "bg-[hsl(350,80%,50%)]/10",
    borderColor: "border-[hsl(350,80%,50%)]/40",
    headerBg: "bg-[hsl(350,80%,50%)]",
    overview: "Home Health and Home Care providers deliver healthcare and personal care services in individuals' homes. Home Health Agencies (HHA) are licensed by the Ohio Department of Health (ODH) and can provide skilled nursing, therapy, and aide services. Home Care (non-medical) agencies focus on personal care, homemaker services, and companion care. Both can contract with MCOs like Buckeye Health Plan for HCBS services.",
    requirements: [
      "ODH licensure for Home Health Agencies (HHA)",
      "Medicare/Medicaid certification (for HHA)",
      "DODD certification for DD-specific services (optional)",
      "MCO credentialing (Buckeye, Molina, CareSource, etc.)",
      "RN supervision for skilled services",
      "Background checks (BCI/FBI) for all staff",
      "EVV (Electronic Visit Verification) compliance"
    ],
    services: [
      "Skilled Nursing (RN/LPN visits)",
      "Physical Therapy (PT)",
      "Occupational Therapy (OT)",
      "Speech-Language Pathology (SLP)",
      "Home Health Aide Services",
      "Personal Care/Homemaker Services",
      "Private Duty Nursing (PDN)",
      "Companion/Respite Care"
    ],
    pros: [
      "Multiple payer sources (MCOs, Medicare, Medicaid, private)",
      "Growing demand due to aging population",
      "Can serve DD and non-DD populations",
      "Scalable with flexible staffing models",
      "MCO contracts provide steady referral pipeline"
    ],
    cons: [
      "Complex multi-payer billing requirements",
      "ODH licensing is rigorous for HHA",
      "Competitive market with many established agencies",
      "RN supervision requirements add overhead",
      "EVV compliance can be challenging"
    ],
    averageRevenue: "$50-$150/visit (skilled); $18-$30/hr (personal care)",
    startupCost: "$50,000 - $200,000 (HHA); $15,000 - $50,000 (Home Care)",
    waivers: ["MCO HCBS", "PASSPORT", "MyCare Ohio", "ODM State Plan"],
    clientTips: [
      "Enroll with ALL Ohio MCOs—each has different member populations",
      "Buckeye Health Plan HCBS is a major referral source—complete training first",
      "Build relationships with hospital discharge planners",
      "Offer evening/weekend services—many agencies don't",
      "Partner with DD providers for specialized nursing needs",
      "Get certified for OhioRISE for behavioral health-related referrals"
    ]
  },
  {
    id: "medical-transportation",
    name: "Medical Transportation",
    icon: Car,
    shortDescription: "Non-Emergency Medical Transportation (NEMT) services for Medicaid members",
    color: "hsl(215,16%,47%)",
    bgColor: "bg-[hsl(215,16%,47%)]/10",
    borderColor: "border-[hsl(215,16%,47%)]/40",
    headerBg: "bg-[hsl(215,16%,47%)]",
    overview: "Medical Transportation providers offer Non-Emergency Medical Transportation (NEMT) services to Medicaid members who need rides to medical appointments, day programs, and waiver services. Ohio contracts with transportation brokers (like ModivCare and MTM) who then subcontract with local providers. This service is critical for ensuring individuals can access healthcare and DD services.",
    requirements: [
      "PUCO (Public Utilities Commission of Ohio) certification for for-hire vehicles",
      "Commercial auto insurance ($1M+ liability recommended)",
      "Vehicle inspections and safety compliance",
      "Driver background checks (BCI/FBI)",
      "CPR/First Aid certification for drivers",
      "Wheelchair accessible vehicles (WAV) for certain contracts",
      "Broker credentialing (ModivCare, MTM, LogistiCare)"
    ],
    services: [
      "Non-Emergency Medical Transportation (NEMT)",
      "Ambulatory transportation (walk-on passengers)",
      "Wheelchair accessible transportation",
      "Stretcher transportation",
      "Day program transportation",
      "Dialysis and recurring appointment transport",
      "Mental health appointment transport"
    ],
    pros: [
      "Steady demand—Medicaid guarantees transportation benefit",
      "Multiple revenue streams (brokers, MCOs, private pay)",
      "Can start with 1-2 vehicles and scale",
      "Lower startup costs than residential services",
      "Consistent recurring trips (dialysis, day programs)"
    ],
    cons: [
      "Tight margins on broker rates ($15-25/trip)",
      "High vehicle maintenance and fuel costs",
      "No-shows affect profitability",
      "Insurance costs significant",
      "Broker payment delays (30-60 days)"
    ],
    averageRevenue: "$15-$45/trip (ambulatory); $35-$75/trip (wheelchair)",
    startupCost: "$25,000 - $75,000 (1-3 vehicles)",
    waivers: ["Medicaid NEMT", "MCO Transportation", "Waiver Transportation"],
    clientTips: [
      "Credential with ALL major brokers—ModivCare, MTM, LogistiCare",
      "Specialize in wheelchair transport—higher rates, less competition",
      "Build relationships with dialysis centers for recurring contracts",
      "Contract directly with DD day programs for dedicated routes",
      "Offer stretcher service—premium rates with fewer competitors",
      "Maintain impeccable on-time performance—brokers track metrics"
    ]
  },
  {
    id: "adult-day-services",
    name: "Adult Day Services",
    icon: Sun,
    shortDescription: "Community-based day programs providing supervision, activities, and skill building",
    color: "hsl(48,96%,53%)",
    bgColor: "bg-[hsl(48,96%,53%)]/10",
    borderColor: "border-[hsl(48,96%,53%)]/40",
    headerBg: "bg-[hsl(48,96%,53%)]",
    overview: "Adult Day Services (ADS) provide structured daytime programs for adults with developmental disabilities, offering supervision, therapeutic activities, skill-building, and community integration. Programs may include Adult Day Support (non-medical) or Adult Day Health (medical/nursing component). These services allow individuals to engage in meaningful activities while giving caregivers respite.",
    requirements: [
      "DODD certification as Adult Day Services provider",
      "Licensed facility meeting fire, safety, and ADA codes",
      "Program director with required DODD training",
      "Staff-to-participant ratios (typically 1:6 to 1:8)",
      "Activity programming and documentation",
      "Transportation plan for participants",
      "RN oversight for Adult Day Health (medical) programs"
    ],
    services: [
      "Adult Day Support (non-medical)",
      "Adult Day Health (medical/nursing component)",
      "Vocational Habilitation",
      "Community Integration Activities",
      "Social and Recreational Programming",
      "Life Skills Training",
      "Personal Care Assistance",
      "Meals and Nutrition Services"
    ],
    pros: [
      "Predictable daily attendance and revenue",
      "Can serve 20-50+ individuals per day",
      "Multiple funding streams (waivers, MCOs, private)",
      "Lower staffing costs than 24/7 residential",
      "Strong community demand as alternative to sheltered workshops"
    ],
    cons: [
      "Facility costs (rent, utilities, maintenance)",
      "Transportation is often expected/required",
      "Staff recruitment for daytime hours",
      "Attendance fluctuations affect revenue",
      "Programming requirements are detailed"
    ],
    averageRevenue: "$75-$150/person/day (ADS); $100-$200/day (ADH with nursing)",
    startupCost: "$75,000 - $200,000",
    waivers: ["Individual Options (IO)", "Level One", "SELF", "MCO Day Services"],
    clientTips: [
      "Location is key—choose areas with accessible public transit",
      "Offer transportation—many families need this included",
      "Specialize in a niche (art therapy, employment prep, medical needs)",
      "Build SSA relationships for ISP referrals to your program",
      "Partner with residential providers who need day programming",
      "Offer extended hours (6am-6pm) for working family caregivers"
    ]
  },
  {
    id: "money-manager",
    name: "Money Manager Services",
    icon: Wallet,
    shortDescription: "Financial management services including Representative Payee and budget support for individuals",
    color: "hsl(38,92%,50%)",
    bgColor: "bg-[hsl(38,92%,50%)]/10",
    borderColor: "border-[hsl(38,92%,50%)]/40",
    headerBg: "bg-[hsl(38,92%,50%)]",
    overview: "Money Manager Services help individuals with developmental disabilities and other vulnerable populations manage their finances. Services include Representative Payee (managing Social Security benefits on someone's behalf), ABLE Account management, budgeting assistance, bill pay services, and financial literacy education. These services ensure individuals' financial security while promoting independence.",
    requirements: [
      "SSA Representative Payee designation (for Rep Payee services)",
      "Surety bond ($50,000+ typically required by SSA)",
      "Fidelity insurance/crime coverage",
      "Accounting/bookkeeping systems for each beneficiary",
      "Annual SSA accounting report compliance",
      "Background checks for all staff handling funds",
      "Professional liability insurance"
    ],
    services: [
      "Representative Payee Services",
      "ABLE Account Management (STABLE)",
      "Budgeting and Financial Planning",
      "Bill Pay Services",
      "Financial Literacy Training",
      "Benefits Coordination",
      "Emergency Funds Management",
      "Tax Preparation Assistance"
    ],
    pros: [
      "Steady monthly income from management fees",
      "Low overhead—can operate from home office",
      "Critical service with high demand",
      "Builds long-term relationships with individuals/families",
      "Can combine with other DD services"
    ],
    cons: [
      "SSA limits on fee collection ($47-$96/month typical)",
      "Strict fiduciary responsibility and liability",
      "Annual accounting requirements to SSA",
      "Beneficiary complaints go to SSA",
      "Surety bond requirements can be challenging"
    ],
    averageRevenue: "$47-$96/beneficiary/month (SSA fees); varies for non-SSA services",
    startupCost: "$10,000 - $30,000",
    waivers: ["SSA Representative Payee Program", "County Board Contracts", "Private Pay"],
    clientTips: [
      "Build relationships with SSAs—they often need Rep Payee referrals",
      "Partner with residential providers who need financial management for residents",
      "Contact County Boards about contracts for money management services",
      "Specialize in ABLE Account management—growing need with STABLE program",
      "Offer financial literacy workshops to build referral pipeline",
      "Connect with guardians and families seeking trustworthy financial support"
    ]
  }
];

// Funding Sources (MCOs)

// Funding Sources (MCOs)
const fundingSources = [
  {
    id: "buckeye",
    name: "Buckeye Health Plan",
    logo: "🦌",
    parent: "Centene Corporation",
    phone: "1-866-246-4358",
    website: "https://www.buckeyehealthplan.com",
    providerPortal: "https://www.buckeyehealthplan.com/providers.html",
    color: "bg-orange-500",
    description: "One of Ohio's largest Medicaid Managed Care Organizations serving individuals with developmental disabilities.",
    keyFeatures: [
      "OhioRISE program participation",
      "Behavioral health integration",
      "Care management support",
      "Provider incentive programs"
    ],
    averageRates: "Competitive with state fee schedule",
    claimSubmission: "Electronic via Availity or direct portal",
    tips: [
      "Register in provider portal early—enrollment takes 30-60 days",
      "Maintain updated NPI and taxonomy codes",
      "Use electronic billing for faster payment (typically 14-21 days)",
      "Contact provider relations for rate negotiations on high-volume services"
    ]
  },
  {
    id: "molina",
    name: "Molina Healthcare of Ohio",
    logo: "💙",
    parent: "Molina Healthcare, Inc.",
    phone: "1-800-642-4168",
    website: "https://www.molinahealthcare.com/members/oh",
    providerPortal: "https://provider.molinahealthcare.com",
    color: "bg-blue-600",
    description: "National MCO with strong presence in Ohio, known for wraparound care coordination and community partnerships.",
    keyFeatures: [
      "Integrated behavioral health",
      "Social determinants of health programs",
      "Community health workers",
      "Quality bonus programs"
    ],
    averageRates: "Typically matches or exceeds Medicaid fee schedule",
    claimSubmission: "Availity, Change Healthcare, or direct portal",
    tips: [
      "Participate in quality improvement programs for bonus payments",
      "Utilize care coordinators for complex cases",
      "Submit prior authorizations at least 5 business days before service",
      "Check eligibility daily—member plans change frequently"
    ]
  },
  {
    id: "caresource",
    name: "CareSource",
    logo: "💚",
    parent: "CareSource (nonprofit)",
    phone: "1-800-488-0134",
    website: "https://www.caresource.com",
    providerPortal: "https://www.caresource.com/providers",
    color: "bg-green-600",
    description: "Ohio-based nonprofit MCO with deep roots in the state, emphasizing whole-person care and community investment.",
    keyFeatures: [
      "Life Services programs",
      "Extensive provider network",
      "Community reinvestment focus",
      "OhioRISE wraparound support"
    ],
    averageRates: "Competitive rates, especially for in-network providers",
    claimSubmission: "CareSource provider portal or Availity",
    tips: [
      "Apply for Life Services provider status for additional referrals",
      "Use the provider portal mobile app for real-time eligibility",
      "Attend quarterly provider webinars for updates",
      "Build relationships with local care coordinators"
    ]
  },
  {
    id: "amerihealth",
    name: "AmeriHealth Caritas Ohio",
    logo: "❤️",
    parent: "AmeriHealth Caritas",
    phone: "1-833-230-2091",
    website: "https://www.amerihealthcaritasoh.com",
    providerPortal: "https://navinet.navimedix.com",
    color: "bg-red-600",
    description: "Mission-driven MCO focused on underserved populations with specialized programs for DD population.",
    keyFeatures: [
      "Specialized DD care management",
      "Community-based care teams",
      "Health equity initiatives",
      "Provider education programs"
    ],
    averageRates: "Competitive with state benchmarks",
    claimSubmission: "NaviNet portal, Availity, or Change Healthcare",
    tips: [
      "Engage with assigned care managers early in member relationship",
      "Document all care coordination activities for quality measures",
      "Submit complete documentation to avoid claim denials",
      "Request provider advocate support for complex billing issues"
    ]
  },
  {
    id: "anthem",
    name: "Anthem Blue Cross Blue Shield",
    logo: "🔵",
    parent: "Elevance Health (formerly Anthem Inc.)",
    phone: "1-855-364-0974",
    website: "https://www.anthem.com/medicaid/ohio",
    providerPortal: "https://www.availity.com",
    color: "bg-blue-800",
    description: "National insurer with Medicaid managed care presence in Ohio, offering robust technology and provider resources.",
    keyFeatures: [
      "Advanced provider portal",
      "Real-time claim status",
      "Integrated prior auth system",
      "Quality incentive programs"
    ],
    averageRates: "Generally aligns with state fee schedule",
    claimSubmission: "Availity (preferred) or direct EDI",
    tips: [
      "Use Availity for fastest claim processing",
      "Enroll in electronic remittance advice (ERA) for payment tracking",
      "Check prior auth requirements—some services auto-approve",
      "Leverage provider education webinars for billing updates"
    ]
  },
  {
    id: "unitedhealthcare",
    name: "UnitedHealthcare Community Plan",
    logo: "🧡",
    parent: "UnitedHealth Group",
    phone: "1-800-895-2017",
    website: "https://www.uhccommunityplan.com/oh",
    providerPortal: "https://www.uhcprovider.com",
    color: "bg-orange-600",
    description: "One of the nation's largest health insurers with comprehensive Medicaid managed care offerings in Ohio.",
    keyFeatures: [
      "My Care My Way self-direction",
      "Optum behavioral health integration",
      "Comprehensive provider portal",
      "Value-based care programs"
    ],
    averageRates: "Competitive; value-based bonuses available",
    claimSubmission: "UHC Provider Portal or Availity",
    tips: [
      "Participate in value-based programs for enhanced reimbursement",
      "Use Link platform for streamlined prior authorizations",
      "Track quality metrics in provider portal dashboard",
      "Request dedicated provider rep for multi-location agencies"
    ]
  }
];

// Comparison data for provider types
const providerComparison = [
  { feature: "Startup Cost", groupHome: "$150K-$500K+", icf: "$500K-$2M+", sharedLiving: "$5K-$20K", independent: "$500-$2K", agency: "$25K-$100K+", youthHousing: "$141K-$314K", homeHealth: "$15K-$200K", medTransport: "$25K-$75K", adultDay: "$75K-$200K" },
  { feature: "Avg Revenue/Individual", groupHome: "$8K-$15K/mo", icf: "$12K-$25K/mo", sharedLiving: "$3K-$5K/mo", independent: "$15-$30/hr", agency: "Varies by service", youthHousing: "$2.5K-$5K/mo", homeHealth: "$50-$150/visit", medTransport: "$15-$75/trip", adultDay: "$75-$200/day" },
  { feature: "Licensing Complexity", groupHome: "High", icf: "Very High", sharedLiving: "Moderate", independent: "Low", agency: "Moderate-High", youthHousing: "Moderate", homeHealth: "High (ODH)", medTransport: "Moderate (PUCO)", adultDay: "Moderate-High" },
  { feature: "Staffing Required", groupHome: "24/7 team", icf: "24/7 + nursing", sharedLiving: "1 caregiver", independent: "Self only", agency: "Multiple DSPs", youthHousing: "Case managers + on-call", homeHealth: "RN + aides", medTransport: "Drivers", adultDay: "DSPs + Program Dir" },
  { feature: "Regulatory Oversight", groupHome: "DODD", icf: "ODH + Federal", sharedLiving: "DODD", independent: "DODD", agency: "DODD", youthHousing: "ODJFS/DODD", homeHealth: "ODH + MCOs", medTransport: "PUCO + Brokers", adultDay: "DODD" },
  { feature: "Time to Start", groupHome: "6-12 months", icf: "12-24 months", sharedLiving: "2-4 months", independent: "1-2 months", agency: "3-6 months", youthHousing: "4-8 months", homeHealth: "4-8 months", medTransport: "2-4 months", adultDay: "4-8 months" },
  { feature: "Scalability", groupHome: "Moderate", icf: "Limited", sharedLiving: "Limited", independent: "Limited", agency: "High", youthHousing: "Moderate-High", homeHealth: "High", medTransport: "High", adultDay: "Moderate-High" },
];

// Detailed Funding Types Data
const fundingTypesData = [
  {
    fundingType: "HCBS Waivers (IO, Level One, SELF)",
    whoPays: "Medicaid",
    whatItCovers: "Residential habilitation, supported living, personal care, transportation",
    whoAdministers: "Ohio Department of Developmental Disabilities via County Boards",
    commonUse: "Primary funding for group homes",
    color: "bg-primary/10 border-primary/30"
  },
  {
    fundingType: "County Board Levy Funds",
    whoPays: "Local tax levies",
    whatItCovers: "Gap services, bridge funding, crisis support",
    whoAdministers: "County Board of DD",
    commonUse: "Supplemental support",
    color: "bg-amber-500/10 border-amber-500/30"
  },
  {
    fundingType: "Medicaid State Plan Services",
    whoPays: "Medicaid",
    whatItCovers: "Nursing, therapies, behavioral health",
    whoAdministers: "Ohio Medicaid",
    commonUse: "Add-on clinical services",
    color: "bg-blue-500/10 border-blue-500/30"
  },
  {
    fundingType: "SSI or SSDI (Room and Board)",
    whoPays: "Individual",
    whatItCovers: "Housing, food, utilities",
    whoAdministers: "Social Security Administration",
    commonUse: "Required for residential settings",
    color: "bg-purple-500/10 border-purple-500/30"
  },
  {
    fundingType: "Private Pay",
    whoPays: "Individual or family",
    whatItCovers: "Services not waiver funded",
    whoAdministers: "Provider",
    commonUse: "Limited or transitional use",
    color: "bg-slate-500/10 border-slate-500/30"
  },
  {
    fundingType: "ICF IID Funding",
    whoPays: "Medicaid",
    whatItCovers: "Facility-based residential care",
    whoAdministers: "Ohio Medicaid",
    commonUse: "Institutional model",
    color: "bg-orange-500/10 border-orange-500/30"
  },
  {
    fundingType: "Grants or Donations",
    whoPays: "Foundations or donors",
    whatItCovers: "Training, upgrades, special projects",
    whoAdministers: "Grantor",
    commonUse: "Supplemental only",
    color: "bg-green-500/10 border-green-500/30"
  },
  {
    fundingType: "Managed Care (Buckeye, etc.)",
    whoPays: "Medicaid",
    whatItCovers: "Behavioral health or medical services",
    whoAdministers: "Managed Care Organization",
    commonUse: "Non-waiver services only",
    color: "bg-red-500/10 border-red-500/30"
  }
];

// Audit Risk Data
const auditRiskData = [
  {
    fundingType: "HCBS Waivers",
    highRiskAreas: "Service delivery vs ISP alignment, billing accuracy",
    commonFindings: "Billing without documentation, services not in ISP",
    riskLevel: "high"
  },
  {
    fundingType: "County Board Levy Funds",
    highRiskAreas: "Justification and authorization",
    commonFindings: "Using levy funds without clear purpose",
    riskLevel: "medium"
  },
  {
    fundingType: "Medicaid State Plan",
    highRiskAreas: "Credentialing and scope",
    commonFindings: "Billing outside provider scope",
    riskLevel: "high"
  },
  {
    fundingType: "SSI or SSDI",
    highRiskAreas: "Room and board separation",
    commonFindings: "Mixing service costs with housing costs",
    riskLevel: "medium"
  },
  {
    fundingType: "Private Pay",
    highRiskAreas: "Duplication of services",
    commonFindings: "Charging privately for waiver services",
    riskLevel: "high"
  },
  {
    fundingType: "ICF IID",
    highRiskAreas: "Medical oversight",
    commonFindings: "Missing required clinical documentation",
    riskLevel: "high"
  },
  {
    fundingType: "Grants",
    highRiskAreas: "Restricted use",
    commonFindings: "Using funds outside grant purpose",
    riskLevel: "medium"
  },
  {
    fundingType: "Managed Care",
    highRiskAreas: "Authorization and coordination",
    commonFindings: "Billing without prior authorization",
    riskLevel: "high"
  }
];

import { useState } from "react";

export default function ProviderTypesPage() {
  const [expandedProviders, setExpandedProviders] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState("provider-types");
  const { isDemoMode, enableDemoMode, disableDemoMode } = useDemo();

  const handleDemoToggle = (enabled: boolean) => {
    if (enabled) {
      enableDemoMode();
      toast.success("Demo mode activated with sample provider profile");
    } else {
      disableDemoMode();
    }
  };

  const toggleAllProviders = () => {
    if (expandedProviders.length === providerTypes.length) {
      setExpandedProviders([]);
    } else {
      setExpandedProviders(providerTypes.map((p) => p.id));
    }
  };

  const handleProviderCardClick = (providerId: string) => {
    // Switch to provider-types tab
    setActiveTab("provider-types");
    
    // Expand the selected provider accordion
    setExpandedProviders(prev => 
      prev.includes(providerId) ? prev : [...prev, providerId]
    );
    
    // Wait for tab switch and accordion expansion, then scroll
    setTimeout(() => {
      const element = document.getElementById(providerId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  return (
    <Layout>
      <PageSEOConfig page="providerTypes" />
      
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Demo Mode Banner */}
        {isDemoMode && <DemoModeBanner />}

        {/* Demo Provider Profile Card */}
        {isDemoMode && (
          <Card className="mb-8 bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border-emerald-500/30">
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-emerald-500/20">
                    <Building className="h-6 w-6 text-emerald-600" />
                  </div>
                  <div>
                    <Badge className="bg-emerald-500 text-white mb-1">Demo Profile</Badge>
                    <h3 className="text-lg font-semibold">{demoProviderProfile.agencyName}</h3>
                  </div>
                </div>
                <Badge variant="outline" className="bg-background">
                  {demoProviderProfile.primaryWaiver}
                </Badge>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Staff</p>
                  <p className="font-semibold">{demoProviderProfile.staffCount} employees</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Individuals Served</p>
                  <p className="font-semibold">{demoProviderProfile.individualsServed}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Counties</p>
                  <p className="font-semibold">{demoProviderProfile.counties.join(", ")}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Annual Revenue</p>
                  <p className="font-semibold text-emerald-600">{demoProviderProfile.annualRevenue}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Badge className="bg-primary/10 text-primary border-primary/30">Provider Guide</Badge>
            
            {/* Demo Mode Toggle */}
            {!isDemoMode && (
              <div className="flex items-center gap-2 p-2 rounded-lg border bg-muted/30">
                <FlaskConical className="h-4 w-4 text-muted-foreground" />
                <span className="text-xs text-muted-foreground hidden sm:inline">Demo</span>
                <Switch 
                  checked={isDemoMode} 
                  onCheckedChange={handleDemoToggle}
                  className="data-[state=checked]:bg-emerald-500"
                />
              </div>
            )}
          </div>
          <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-4">
            Ohio HCBS Provider Types & Funding
          </h1>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Comprehensive guide to becoming an HCBS provider in Ohio—from 
            Group Homes and ICFs to Independent Providers and Home Health & Home Care—plus essential 
            information on MCO funding sources like Buckeye, Molina, and CareSource.
          </p>
          <div className="flex justify-center mt-4">
            <TextToSpeech 
              text="Ohio HCBS Provider Types and Funding Guide. This comprehensive guide covers becoming a Home and Community-Based Services provider in Ohio, including Group Homes, ICFs, Shared Living, Independent Providers, Agency Providers, Youth Housing, Home Health & Home Care, Medical Transportation, Adult Day Services, and Money Manager services. Learn about startup costs, requirements, funding sources, and MCO enrollment."
              variant="button"
              label="Listen to Overview"
            />
          </div>
        </div>

        {/* Quick Navigation - Provider Type Pills (Matching ProviderSelector layout) */}
        <div className="flex justify-center mb-12">
          <div className="inline-flex flex-wrap h-auto gap-1.5 items-center justify-center rounded-md bg-muted p-1.5">
            {providerTypes.map((type, index) => {
              const colorData = [
                "hsl(221,83%,53%)",   // Group Home - Blue
                "hsl(142,71%,45%)",   // ICF - Green
                "hsl(24,95%,53%)",    // Shared Living - Orange
                "hsl(280,65%,60%)",   // Independent - Purple
                "hsl(340,75%,55%)",   // Agency - Pink
                "hsl(174,72%,40%)",   // Youth Housing - Teal
                "hsl(350,80%,50%)",   // Home Health - Red
                "hsl(45,93%,47%)",    // Medical Transport - Amber
                "hsl(48,96%,53%)",    // Adult Day - Yellow
                "hsl(160,60%,40%)"    // Money Manager - Teal-green
              ];
              const shortNames = [
                "Group Home", "ICF", "Shared Living", "Independent", "Agency", 
                "Youth Housing", "Home Health", "NEMT", "Adult Day", "Money Mgr"
              ];
              const color = colorData[index] || colorData[0];
              return (
                <button 
                  key={type.id}
                  type="button"
                  onClick={() => handleProviderCardClick(type.id)}
                  className="text-[9px] sm:text-[10px] md:text-xs px-2 py-1.5 flex items-center gap-1 whitespace-nowrap rounded-sm transition-all duration-200 hover:bg-background hover:shadow-sm text-muted-foreground hover:text-foreground"
                >
                  <type.icon 
                    className="h-3 w-3 shrink-0" 
                    style={{ color }} 
                  />
                  <span className="truncate max-w-[60px] sm:max-w-none">{shortNames[index]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Provider Type Quiz */}
        <div className="mb-8">
          <ProviderTypeQuiz />
        </div>

        {/* Startup Cost Calculator */}
        <div className="mb-8">
          <StartupCostCalculator />
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-12">
          <TabsList className="flex flex-wrap h-auto gap-1 w-full max-w-4xl mx-auto sm:grid sm:grid-cols-6">
            <TabsTrigger value="provider-types" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px]">Types</TabsTrigger>
            <TabsTrigger value="youth-housing" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px]">Youth</TabsTrigger>
            <TabsTrigger value="funding-details" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px]">Details</TabsTrigger>
            <TabsTrigger value="funding" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px]">MCO</TabsTrigger>
            <TabsTrigger value="mco-tracker" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px]">Tracker</TabsTrigger>
            <TabsTrigger value="comparison" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px]">Compare</TabsTrigger>
          </TabsList>

          {/* Youth Housing Tab */}
          <TabsContent value="youth-housing" className="mt-8">
            <YouthHousingProviders />
          </TabsContent>

          {/* Provider Types Tab */}
          <TabsContent value="provider-types" className="mt-8">
            <div className="flex justify-end mb-4">
              <Button variant="outline" size="sm" onClick={toggleAllProviders}>
                {expandedProviders.length === providerTypes.length ? "Collapse All" : "Expand All"}
              </Button>
            </div>
            <Accordion type="multiple" value={expandedProviders} onValueChange={setExpandedProviders} className="space-y-4">
              {providerTypes.map((type) => (
                <AccordionItem key={type.id} value={type.id} id={type.id} className={`border rounded-xl ${type.borderColor} scroll-mt-24 overflow-hidden`}>
                  <AccordionTrigger className={`px-6 py-4 hover:no-underline ${type.bgColor}`}>
                    <div className="flex items-center gap-4 w-full">
                      <div className={`w-12 h-12 rounded-xl ${type.bgColor} flex items-center justify-center border ${type.borderColor} shrink-0`}>
                        <type.icon className="h-6 w-6" style={{ color: type.color }} />
                      </div>
                      <div className="flex-1 text-left">
                        <h3 className="font-semibold text-lg">{type.name}</h3>
                        <p className="text-sm text-muted-foreground">{type.shortDescription}</p>
                      </div>
                      <div className="text-right hidden md:block mr-4">
                        <div className="text-xs text-muted-foreground">Avg Revenue</div>
                        <div className="font-bold text-sm text-[hsl(var(--traffic-green))]">{type.averageRevenue}</div>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-6 pb-6">
                    <p className="text-muted-foreground mb-6 pt-4">{type.overview}</p>
                    
                    <div className="grid md:grid-cols-2 gap-6 mb-6">
                      {/* Requirements */}
                      <div>
                        <h4 className="font-semibold flex items-center gap-2 mb-3">
                          <FileText className="h-4 w-4 text-primary" />
                          Requirements
                        </h4>
                        <ul className="space-y-2">
                          {type.requirements.map((req, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm">
                              <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                              <span className="text-muted-foreground">{req}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      {/* Services */}
                      <div>
                        <h4 className="font-semibold flex items-center gap-2 mb-3">
                          <Briefcase className="h-4 w-4 text-primary" />
                          Available Services
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {type.services.map((service, i) => (
                            <Badge key={i} variant="secondary" className="text-xs">
                              {service}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Pros & Cons */}
                    <div className="grid md:grid-cols-2 gap-6 mb-6">
                      <div className="bg-[hsl(var(--traffic-green))]/5 rounded-lg p-4 border border-[hsl(var(--traffic-green))]/20">
                        <h4 className="font-semibold text-[hsl(var(--traffic-green))] mb-3 flex items-center gap-2">
                          <Star className="h-4 w-4" /> Advantages
                        </h4>
                        <ul className="space-y-2">
                          {type.pros.map((pro, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                              <span className="text-[hsl(var(--traffic-green))]">+</span> {pro}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="bg-amber-500/5 rounded-lg p-4 border border-amber-500/20">
                        <h4 className="font-semibold text-amber-600 mb-3 flex items-center gap-2">
                          <AlertCircle className="h-4 w-4" /> Considerations
                        </h4>
                        <ul className="space-y-2">
                          {type.cons.map((con, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                              <span className="text-amber-500">•</span> {con}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Financial Summary */}
                    <div className="flex flex-wrap gap-4 p-4 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-5 w-5 text-[hsl(var(--traffic-green))]" />
                        <div>
                          <div className="text-xs text-muted-foreground">Startup Cost</div>
                          <div className="font-semibold">{type.startupCost}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Wallet className="h-5 w-5 text-primary" />
                        <div>
                          <div className="text-xs text-muted-foreground">Waivers</div>
                          <div className="font-semibold">{type.waivers.join(", ")}</div>
                        </div>
                      </div>
                    </div>

                    {/* Client Acquisition Tips */}
                    {type.clientTips && type.clientTips.length > 0 && (
                      <div className="mt-6 p-4 rounded-lg border-2 border-primary/20 bg-primary/5">
                        <h4 className="font-semibold flex items-center gap-2 mb-3 text-primary">
                          <Users className="h-4 w-4" />
                          Getting Clients: Tips for {type.name}
                        </h4>
                        <ul className="space-y-2">
                          {type.clientTips.map((tip, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm">
                              <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                              <span>{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Home Health Training Hub - Scenarios, Pitfalls, Tools */}
                    {type.id === "home-healthcare" && (
                      <div className="mt-8 pt-6 border-t">
                        <HomeHealthScenarios />
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </TabsContent>

          {/* Funding Details Tab - NEW */}
          <TabsContent value="funding-details" className="mt-8">
            <div className="space-y-8">
              {/* Export Button */}
              <div className="flex justify-end mb-4">
                <FundingAuditPDF fundingTypesData={fundingTypesData} auditRiskData={auditRiskData} />
              </div>

              {/* Funding Types Table */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Table className="h-5 w-5 text-primary" />
                    Ohio DD Funding Types Overview
                  </CardTitle>
                  <CardDescription>
                    Understanding the different funding streams is essential for proper billing and compliance
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b bg-muted/50">
                          <th className="text-left py-3 px-3 font-semibold">Funding Type</th>
                          <th className="text-left py-3 px-3 font-semibold">Who Pays</th>
                          <th className="text-left py-3 px-3 font-semibold">What It Covers</th>
                          <th className="text-left py-3 px-3 font-semibold">Who Administers</th>
                          <th className="text-left py-3 px-3 font-semibold">Common Provider Use</th>
                        </tr>
                      </thead>
                      <tbody>
                        {fundingTypesData.map((row, i) => (
                          <tr key={i} className={`border-b last:border-0 ${row.color}`}>
                            <td className="py-3 px-3 font-medium">{row.fundingType}</td>
                            <td className="py-3 px-3 text-muted-foreground">{row.whoPays}</td>
                            <td className="py-3 px-3 text-muted-foreground">{row.whatItCovers}</td>
                            <td className="py-3 px-3 text-muted-foreground">{row.whoAdministers}</td>
                            <td className="py-3 px-3 text-muted-foreground">{row.commonUse}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              {/* How Rates Are Calculated */}
              <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-primary" />
                    How Ohio DODD Rates Are Calculated (Plain Language)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* HCBS Waiver Rates */}
                    <div className="space-y-4">
                      <div className="p-4 rounded-lg bg-background border">
                        <h4 className="font-semibold flex items-center gap-2 mb-3">
                          <Badge className="bg-primary/10 text-primary">HCBS Waiver Rates</Badge>
                        </h4>
                        <p className="text-sm text-muted-foreground mb-3">
                          <strong>Rates are not negotiated by providers.</strong> They are set by:
                        </p>
                        <ul className="space-y-1 text-sm text-muted-foreground">
                          <li className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                            Service type (residential habilitation, supported living, etc.)
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                            Individual acuity or assessed need
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                            Staffing ratios required
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                            Approved rate methodology from DODD
                          </li>
                        </ul>
                        <div className="mt-4 p-3 bg-amber-500/10 rounded-lg border border-amber-500/20">
                          <p className="text-sm font-medium text-amber-700">
                            County Boards authorize services, approve units, and pay based on approved rates. 
                            Providers bill only what is authorized—no more, no less.
                          </p>
                        </div>
                      </div>

                      <div className="p-4 rounded-lg bg-background border">
                        <h4 className="font-semibold flex items-center gap-2 mb-3">
                          <Badge className="bg-amber-500/10 text-amber-700">County Board Levy Rates</Badge>
                        </h4>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                          <li>• Vary by county</li>
                          <li>• Often flat or negotiated</li>
                          <li>• Time-limited or purpose-specific</li>
                        </ul>
                        <p className="mt-3 text-sm text-muted-foreground italic">
                          Documentation must clearly show why levy funds were used instead of waiver funds.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="p-4 rounded-lg bg-background border">
                        <h4 className="font-semibold flex items-center gap-2 mb-3">
                          <Badge className="bg-blue-500/10 text-blue-700">Medicaid State Plan Rates</Badge>
                        </h4>
                        <p className="text-sm text-muted-foreground mb-2">Rates are set by:</p>
                        <ul className="space-y-1 text-sm text-muted-foreground">
                          <li>• Ohio Medicaid</li>
                          <li>• Procedure codes</li>
                          <li>• Credentialed provider type</li>
                        </ul>
                        <p className="mt-3 text-sm text-muted-foreground italic">
                          These services are separate from DODD waivers and require separate enrollment.
                        </p>
                      </div>

                      <div className="p-4 rounded-lg bg-background border">
                        <h4 className="font-semibold flex items-center gap-2 mb-3">
                          <Badge className="bg-purple-500/10 text-purple-700">Room and Board (SSI/SSDI)</Badge>
                        </h4>
                        <p className="text-sm text-muted-foreground mb-2">
                          <strong>This is not a service rate.</strong> Key rules:
                        </p>
                        <ul className="space-y-1 text-sm text-muted-foreground">
                          <li>• Medicaid does not pay room and board</li>
                          <li>• Providers must separate housing costs from service billing</li>
                          <li>• Charges must be consistent and documented</li>
                        </ul>
                      </div>

                      <div className="p-4 rounded-lg bg-background border">
                        <h4 className="font-semibold flex items-center gap-2 mb-3">
                          <Badge className="bg-slate-500/10 text-slate-700">Private Pay Rates</Badge>
                        </h4>
                        <p className="text-sm text-muted-foreground mb-2">Providers set these rates, but:</p>
                        <ul className="space-y-1 text-sm text-muted-foreground">
                          <li>• They must be reasonable</li>
                          <li>• They must match the service delivered</li>
                          <li>• They must not duplicate waiver-funded services</li>
                        </ul>
                      </div>

                      <div className="p-4 rounded-lg bg-background border">
                        <h4 className="font-semibold flex items-center gap-2 mb-3">
                          <Badge className="bg-orange-500/10 text-orange-700">ICF IID Rates</Badge>
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          Higher rates, more regulated, tied to facility costs and medical oversight. 
                          Most Ohio providers operate under HCBS instead.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Audit Risk Areas */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                    Mapping Funding Types to Audit Risk Areas
                  </CardTitle>
                  <CardDescription>
                    Know where auditors focus based on your funding sources
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b bg-muted/50">
                          <th className="text-left py-3 px-3 font-semibold">Funding Type</th>
                          <th className="text-left py-3 px-3 font-semibold">High Risk Audit Areas</th>
                          <th className="text-left py-3 px-3 font-semibold">Common Findings</th>
                          <th className="text-center py-3 px-3 font-semibold">Risk Level</th>
                        </tr>
                      </thead>
                      <tbody>
                        {auditRiskData.map((row, i) => (
                          <tr key={i} className="border-b last:border-0">
                            <td className="py-3 px-3 font-medium">{row.fundingType}</td>
                            <td className="py-3 px-3 text-muted-foreground">{row.highRiskAreas}</td>
                            <td className="py-3 px-3 text-muted-foreground">{row.commonFindings}</td>
                            <td className="py-3 px-3 text-center">
                              <Badge className={
                                row.riskLevel === "high" 
                                  ? "bg-[hsl(var(--traffic-red))]/10 text-[hsl(var(--traffic-red))] border-[hsl(var(--traffic-red))]/30"
                                  : "bg-amber-500/10 text-amber-600 border-amber-500/30"
                              }>
                                {row.riskLevel === "high" ? "High" : "Medium"}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  
                  <div className="mt-6 p-4 bg-[hsl(var(--traffic-red))]/5 rounded-lg border border-[hsl(var(--traffic-red))]/20">
                    <p className="text-sm font-semibold text-[hsl(var(--traffic-red))] flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4" />
                      Key Provider Reminder
                    </p>
                    <p className="text-sm text-muted-foreground mt-2">
                      Audits do not fail because of funding complexity. 
                      <strong> They fail because funding, documentation, and service delivery do not align.</strong>
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Buckeye Clarification */}
              <Card className="border-red-500/30 bg-red-500/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Info className="h-5 w-5 text-red-600" />
                    What About Buckeye Funding?
                  </CardTitle>
                  <CardDescription className="text-red-700 font-medium">
                    Important clarification for providers
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="bg-white/50 rounded-lg p-4 mb-6 border">
                    <p className="text-lg font-semibold text-center text-red-700">
                      Buckeye Community Health Plan does NOT fund DODD waiver services.
                    </p>
                    <p className="text-center text-muted-foreground mt-2">
                      Buckeye is a Managed Care Organization (MCO).
                    </p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="p-4 rounded-lg bg-[hsl(var(--traffic-green))]/5 border border-[hsl(var(--traffic-green))]/20">
                      <h4 className="font-semibold text-[hsl(var(--traffic-green))] mb-3 flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4" />
                        Buckeye MAY Fund
                      </h4>
                      <ul className="space-y-2 text-sm text-muted-foreground">
                        <li>• Behavioral health services</li>
                        <li>• Physical health services</li>
                        <li>• Nursing or therapy services</li>
                        <li>• Services billed under Ohio Medicaid State Plan</li>
                      </ul>
                    </div>

                    <div className="p-4 rounded-lg bg-[hsl(var(--traffic-red))]/5 border border-[hsl(var(--traffic-red))]/20">
                      <h4 className="font-semibold text-[hsl(var(--traffic-red))] mb-3 flex items-center gap-2">
                        <AlertCircle className="h-4 w-4" />
                        Buckeye Does NOT Fund
                      </h4>
                      <ul className="space-y-2 text-sm text-muted-foreground">
                        <li>• Residential habilitation</li>
                        <li>• Supported living</li>
                        <li>• DODD waiver services</li>
                      </ul>
                    </div>
                  </div>

                  <div className="mt-6 p-4 bg-amber-500/10 rounded-lg border border-amber-500/20">
                    <h4 className="font-semibold text-amber-700 mb-2 flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4" />
                      Audit Risk With Buckeye
                    </h4>
                    <p className="text-sm text-muted-foreground mb-3">
                      Risk happens when:
                    </p>
                    <ul className="space-y-1 text-sm text-muted-foreground mb-4">
                      <li>• Providers confuse waiver billing with MCO billing</li>
                      <li>• Services are billed to Buckeye without proper authorization</li>
                      <li>• Services overlap with DODD-funded supports</li>
                    </ul>
                    <div className="p-3 bg-[hsl(var(--traffic-green))]/10 rounded border border-[hsl(var(--traffic-green))]/20">
                      <p className="text-sm font-medium text-[hsl(var(--traffic-green))]">
                        <Target className="h-4 w-4 inline mr-2" />
                        Best Practice: Treat Buckeye services as separate clinical services. 
                        Maintain separate documentation and billing streams.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Buckeye HCBS Training */}
              <BuckeyeHCBSTraining />
            </div>
          </TabsContent>

          {/* Funding Sources Tab (MCOs) - Made Collapsible */}
          <TabsContent value="funding" className="mt-8">
            <div className="mb-8">
              <Card className="bg-gradient-to-r from-primary/5 to-accent/5 border-primary/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-primary" />
                    Ohio Medicaid Managed Care Organizations (MCOs)
                  </CardTitle>
                  <CardDescription>
                    Understanding how to work with Ohio's MCOs is essential for provider success.
                    <strong className="block mt-2 text-amber-600">
                      Note: MCOs like Buckeye do NOT fund DODD waiver services—see "Funding Details" tab for clarification.
                    </strong>
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>

            <Accordion type="multiple" className="space-y-4">
              {fundingSources.map((source) => (
                <AccordionItem key={source.id} value={source.id} className="border rounded-xl overflow-hidden">
                  <AccordionTrigger className="px-6 py-4 hover:no-underline bg-muted/30">
                    <div className="flex items-center gap-4 w-full">
                      <div className={`w-12 h-12 rounded-xl ${source.color} flex items-center justify-center text-xl text-white shrink-0`}>
                        {source.logo}
                      </div>
                      <div className="flex-1 text-left">
                        <h3 className="font-semibold text-lg">{source.name}</h3>
                        <p className="text-sm text-muted-foreground">Parent: {source.parent}</p>
                      </div>
                      <div className="hidden md:flex gap-2 mr-4">
                        <Badge variant="outline">{source.phone}</Badge>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-6 pb-6">
                    <p className="text-muted-foreground mb-4 pt-4">{source.description}</p>
                    
                    <div className="flex gap-2 mb-4">
                      <Button variant="outline" size="sm" asChild>
                        <a href={source.website} target="_blank" rel="noopener noreferrer">
                          <Globe className="h-4 w-4 mr-1" />
                          Website
                        </a>
                      </Button>
                      <Button variant="outline" size="sm" asChild>
                        <a href={`tel:${source.phone}`}>
                          <Phone className="h-4 w-4 mr-1" />
                          Call
                        </a>
                      </Button>
                      <Button variant="outline" size="sm" asChild>
                        <a href={source.providerPortal} target="_blank" rel="noopener noreferrer">
                          Provider Portal
                        </a>
                      </Button>
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-primary" />
                          Key Features
                        </h4>
                        <ul className="space-y-1">
                          {source.keyFeatures.map((feature, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                              <span className="text-[hsl(var(--traffic-green))]">✓</span> {feature}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                          <Star className="h-4 w-4 text-amber-500" />
                          Provider Tips
                        </h4>
                        <ul className="space-y-1">
                          {source.tips.map((tip, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                              <span className="text-amber-500">•</span> {tip}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    
                    <div className="mt-4 p-3 rounded-lg bg-muted/50 grid md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium">Average Rates:</span>
                        <span className="text-muted-foreground ml-2">{source.averageRates}</span>
                      </div>
                      <div>
                        <span className="font-medium">Claim Submission:</span>
                        <span className="text-muted-foreground ml-2">{source.claimSubmission}</span>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>

            {/* Additional Funding Info */}
            <Card className="mt-8 bg-muted/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <HelpCircle className="h-5 w-5 text-primary" />
                  Additional Funding Considerations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold mb-2">Fee-for-Service (FFS)</h4>
                    <p className="text-sm text-muted-foreground">
                      Some DD waiver services are still paid directly by Ohio Medicaid rather than 
                      through MCOs. Check current DODD guidance for FFS vs. MCO billing requirements.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">County Board Contracts</h4>
                    <p className="text-sm text-muted-foreground">
                      Some services may be contracted directly with your local County Board of DD. 
                      Build relationships with your SSA for additional revenue opportunities.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Private Pay</h4>
                    <p className="text-sm text-muted-foreground">
                      Families may pay privately for services not covered by waivers or for 
                      individuals who don't qualify for Medicaid. Set clear private pay rates.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">OhioRISE</h4>
                    <p className="text-sm text-muted-foreground">
                      Ohio's behavioral health program for youth may provide additional billing 
                      opportunities for providers serving transition-age individuals.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* MCO Tracker Tab */}
          <TabsContent value="mco-tracker" className="mt-8">
            <MCOEnrollmentTracker />
          </TabsContent>

          {/* Comparison Tab */}
          <TabsContent value="comparison" className="mt-8">
            {/* Export Button */}
            <div className="flex justify-end mb-4">
              <ProviderComparisonPDF providerComparison={providerComparison} fundingTypesData={fundingTypesData} />
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Scale className="h-5 w-5 text-primary" />
                  Provider Type Comparison
                </CardTitle>
                <CardDescription>
                  Side-by-side comparison to help you choose the right provider model for your situation
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-2 font-semibold">Feature</th>
                        <th className="text-center py-3 px-2 font-semibold">Group Home</th>
                        <th className="text-center py-3 px-2 font-semibold">ICF</th>
                        <th className="text-center py-3 px-2 font-semibold">Shared Living</th>
                        <th className="text-center py-3 px-2 font-semibold">Independent</th>
                        <th className="text-center py-3 px-2 font-semibold">Agency</th>
                        <th className="text-center py-3 px-2 font-semibold text-[hsl(174,72%,40%)]">Youth Housing</th>
                        <th className="text-center py-3 px-2 font-semibold text-[hsl(200,80%,45%)]">Med Transport</th>
                        <th className="text-center py-3 px-2 font-semibold text-[hsl(270,60%,55%)]">Adult Day</th>
                      </tr>
                    </thead>
                    <tbody>
                      {providerComparison.map((row, i) => (
                        <tr key={i} className="border-b last:border-0">
                          <td className="py-3 px-2 font-medium">{row.feature}</td>
                          <td className="py-3 px-2 text-center text-muted-foreground">{row.groupHome}</td>
                          <td className="py-3 px-2 text-center text-muted-foreground">{row.icf}</td>
                          <td className="py-3 px-2 text-center text-muted-foreground">{row.sharedLiving}</td>
                          <td className="py-3 px-2 text-center text-muted-foreground">{row.independent}</td>
                          <td className="py-3 px-2 text-center text-muted-foreground">{row.agency}</td>
                          <td className="py-3 px-2 text-center text-muted-foreground">{row.youthHousing}</td>
                          <td className="py-3 px-2 text-center text-muted-foreground">{row.medTransport}</td>
                          <td className="py-3 px-2 text-center text-muted-foreground">{row.adultDay}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Decision Helper */}
            <Card className="mt-8 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
              <CardHeader>
                <CardTitle>Which Provider Type is Right for You?</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-[hsl(var(--traffic-green))]/20 flex items-center justify-center shrink-0">
                        <UserCheck className="h-4 w-4 text-[hsl(var(--traffic-green))]" />
                      </div>
                      <div>
                        <h4 className="font-semibold">Start as Independent Provider if:</h4>
                        <p className="text-sm text-muted-foreground">
                          You want to test the DD field with minimal investment, prefer flexibility, 
                          and want to build skills before expanding.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                        <Heart className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-semibold">Choose Shared Living if:</h4>
                        <p className="text-sm text-muted-foreground">
                          You want to provide care in your own home, prefer a family-like setting, 
                          and don't need high revenue volume.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center shrink-0">
                        <Building className="h-4 w-4 text-accent" />
                      </div>
                      <div>
                        <h4 className="font-semibold">Build an Agency if:</h4>
                        <p className="text-sm text-muted-foreground">
                          You want to scale, employ others, offer multiple services, and build 
                          a sustainable business over time.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0">
                        <Home className="h-4 w-4 text-amber-600" />
                      </div>
                      <div>
                        <h4 className="font-semibold">Open a Group Home if:</h4>
                        <p className="text-sm text-muted-foreground">
                          You have capital to invest, want residential care, and are ready for 
                          24/7 operations and staffing management.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* CTAs */}
        <div className="grid md:grid-cols-2 gap-6 mt-12">
          <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                  <MapPin className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-2">Ready to Start Your Agency?</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Use our comprehensive Agency Startup Guide for step-by-step guidance on becoming a certified provider.
                  </p>
                  <Button asChild>
                    <Link to="/start-agency">
                      View Startup Guide <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-[hsl(var(--traffic-green))]/5 to-[hsl(var(--traffic-green))]/10 border-[hsl(var(--traffic-green))]/20">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-[hsl(var(--traffic-green))]/20 flex items-center justify-center">
                  <Shield className="h-6 w-6 text-[hsl(var(--traffic-green))]" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-2">Check Your Compliance Readiness</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Take our free Compliance Snapshot to assess your current standing and identify improvement areas.
                  </p>
                  <Button variant="secondary" asChild>
                    <Link to="/snapshot">
                      Take Snapshot <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
