import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Progress } from "@/components/ui/progress";
import { CollapsiblePageSection } from "@/components/CollapsiblePageSection";
import {
  Building2,
  Home,
  Users,
  Heart,
  DollarSign,
  Clock,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  Briefcase,
  GraduationCap,
  Car,
  Sun,
  Wallet,
} from "lucide-react";

interface FundingScenario {
  id: string;
  type: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  startupCosts: {
    category: string;
    amount: string;
    note?: string;
  }[];
  totalStartup: string;
  monthlyOperating: string;
  revenueTimeline: string;
  breakEvenMonths: number;
  scenario: {
    title: string;
    description: string;
    individuals: number;
    monthlyRevenue: string;
    yearOneProjection: string;
  };
  pros: string[];
  cons: string[];
  requirements: string[];
}

const FUNDING_SCENARIOS: FundingScenario[] = [
  {
    id: "icf",
    type: "ICF/IID",
    name: "Intermediate Care Facility",
    icon: Building2,
    description: "Highest level of residential care with 24/7 nursing. Significant capital investment but stable Medicaid reimbursement.",
    startupCosts: [
      { category: "Facility Purchase/Lease", amount: "$300,000 - $800,000", note: "Or $5,000-$15,000/mo lease" },
      { category: "Renovations & Accessibility", amount: "$50,000 - $150,000" },
      { category: "Medical Equipment", amount: "$25,000 - $75,000" },
      { category: "Furnishings (8-16 beds)", amount: "$40,000 - $80,000" },
      { category: "Licensing & Certification", amount: "$15,000 - $30,000" },
      { category: "Initial Staffing (90 days)", amount: "$150,000 - $300,000" },
      { category: "Insurance (annual)", amount: "$30,000 - $60,000" },
      { category: "Working Capital (6 months)", amount: "$200,000 - $400,000" },
    ],
    totalStartup: "$810,000 - $1,895,000",
    monthlyOperating: "$80,000 - $180,000",
    revenueTimeline: "4-8 months to first payment",
    breakEvenMonths: 18,
    scenario: {
      title: "8-Bed ICF in Suburban Columbus",
      description: "Maria purchased a former nursing home for $450,000 and invested $100,000 in renovations. With 8 beds at an average daily rate of $285/day, she reached full census in 6 months.",
      individuals: 8,
      monthlyRevenue: "$68,400",
      yearOneProjection: "$820,800 revenue, -$180,000 net (investment phase)",
    },
    pros: [
      "Stable Medicaid per diem rates",
      "Higher reimbursement for complex needs",
      "24/7 staffing creates jobs",
      "Long-term residents = predictable census",
    ],
    cons: [
      "Highest capital requirements",
      "Complex regulatory compliance",
      "24/7 nursing requirements",
      "Longer time to profitability",
    ],
    requirements: [
      "DODD ICF/IID certification",
      "CMS certification",
      "RN on staff 24/7",
      "Life Safety Code compliance",
      "Ohio Department of Health license",
    ],
  },
  {
    id: "group-home",
    type: "Group Home",
    name: "DODD Waiver Group Home",
    icon: Home,
    description: "Residential services for 4-8 individuals using IO/SELF waiver funding. Community-integrated model with more flexibility than ICF.",
    startupCosts: [
      { category: "Home Purchase/Down Payment", amount: "$50,000 - $100,000", note: "Or $2,000-$4,000/mo lease" },
      { category: "Home Modifications", amount: "$15,000 - $40,000" },
      { category: "Furnishings & Equipment", amount: "$20,000 - $40,000" },
      { category: "Vehicle (accessible)", amount: "$35,000 - $55,000" },
      { category: "DODD Certification", amount: "$5,000 - $10,000" },
      { category: "Initial Staffing (90 days)", amount: "$60,000 - $120,000" },
      { category: "Insurance (annual)", amount: "$12,000 - $25,000" },
      { category: "Working Capital (6 months)", amount: "$75,000 - $150,000" },
    ],
    totalStartup: "$272,000 - $540,000",
    monthlyOperating: "$35,000 - $70,000",
    revenueTimeline: "3-5 months to first payment",
    breakEvenMonths: 12,
    scenario: {
      title: "6-Person Group Home in Akron",
      description: "James leased a large home for $3,200/month and renovated for $25,000. With IO waiver billing averaging $180/day per individual, he reached profitability in month 10 with 5 residents.",
      individuals: 6,
      monthlyRevenue: "$32,400",
      yearOneProjection: "$388,800 revenue, +$45,000 net",
    },
    pros: [
      "Lower startup costs than ICF",
      "Community-integrated setting",
      "Flexible staffing models",
      "Strong demand in most counties",
    ],
    cons: [
      "Waiver authorization required per individual",
      "Variable reimbursement based on ISP",
      "Home maintenance responsibilities",
      "Staff turnover challenges",
    ],
    requirements: [
      "DODD provider certification",
      "Residential services endorsement",
      "Background checks all staff",
      "Fire inspection approval",
      "Zoning compliance",
    ],
  },
  {
    id: "independent",
    type: "Independent Provider",
    name: "Independent/Solo Provider",
    icon: Users,
    description: "Self-employed direct support professional providing Homemaker Personal Care (HPC) or other waiver services. Lowest barrier to entry.",
    startupCosts: [
      { category: "DODD Provider Application", amount: "$200 - $500" },
      { category: "Background Checks (BCI/FBI)", amount: "$50 - $100" },
      { category: "Training & Certifications", amount: "$500 - $1,500" },
      { category: "Business Registration (LLC)", amount: "$99 - $250" },
      { category: "Insurance (liability)", amount: "$500 - $1,500/year" },
      { category: "Transportation (vehicle)", amount: "$0 - $5,000", note: "Existing or used vehicle" },
      { category: "Equipment & Supplies", amount: "$200 - $500" },
      { category: "Working Capital (3 months)", amount: "$3,000 - $8,000" },
    ],
    totalStartup: "$4,549 - $17,350",
    monthlyOperating: "$500 - $1,500",
    revenueTimeline: "1-2 months to first payment",
    breakEvenMonths: 2,
    scenario: {
      title: "HPC Provider in Cleveland",
      description: "Tamika started as an independent HPC provider after working as a DSP for 3 years. With 3 regular clients totaling 35 hours/week at $18.50/hour (waiver rate), she nets approximately $2,400/month after expenses.",
      individuals: 3,
      monthlyRevenue: "$2,590",
      yearOneProjection: "$31,080 revenue, +$24,000 net",
    },
    pros: [
      "Minimal startup capital needed",
      "Fast time to revenue",
      "Flexible schedule",
      "Work directly with individuals you choose",
    ],
    cons: [
      "Limited income potential",
      "No benefits unless self-provided",
      "Must manage own billing/admin",
      "Dependent on individual authorizations",
    ],
    requirements: [
      "DODD independent provider certification",
      "First Aid/CPR certification",
      "Medication administration (if applicable)",
      "Background check cleared",
      "Own transportation",
    ],
  },
  {
    id: "agency-nonmed",
    type: "Agency (Non-Medical)",
    name: "Home Care Agency (Non-Medical)",
    icon: Heart,
    description: "Agency model providing HPC, Community Integration, and day services without residential component. Scalable with moderate investment.",
    startupCosts: [
      { category: "Office Space (lease deposit)", amount: "$3,000 - $8,000" },
      { category: "Office Equipment & Furnishings", amount: "$5,000 - $15,000" },
      { category: "DODD Certification", amount: "$3,000 - $8,000" },
      { category: "Billing/Scheduling Software", amount: "$2,000 - $5,000/year" },
      { category: "Initial Staff Recruitment", amount: "$5,000 - $15,000" },
      { category: "Insurance (annual)", amount: "$8,000 - $20,000" },
      { category: "Marketing & Branding", amount: "$2,000 - $8,000" },
      { category: "Working Capital (6 months)", amount: "$50,000 - $100,000" },
    ],
    totalStartup: "$78,000 - $179,000",
    monthlyOperating: "$15,000 - $40,000",
    revenueTimeline: "2-4 months to first payment",
    breakEvenMonths: 8,
    scenario: {
      title: "Community Services Agency in Dayton",
      description: "Robert launched an agency providing HPC and Adult Day services. Starting with 5 staff serving 12 individuals, he grew to 15 staff and 40 individuals by year two. Average billing of $22/hour with 800 hours/month service delivery.",
      individuals: 40,
      monthlyRevenue: "$17,600",
      yearOneProjection: "$211,200 revenue, +$35,000 net",
    },
    pros: [
      "Scalable business model",
      "No facility requirements",
      "Multiple service line options",
      "Lower regulatory burden than residential",
    ],
    cons: [
      "Staff recruitment and retention",
      "EVV compliance requirements",
      "Competition for DSP workforce",
      "County board relationships essential",
    ],
    requirements: [
      "DODD agency certification",
      "NPI number",
      "Medicaid enrollment",
      "EVV-compliant system",
      "Workers compensation insurance",
    ],
  },
  {
    id: "shared-living",
    type: "Shared Living",
    name: "Shared Living",
    icon: Home,
    description: "Individual or couple provides 24/7 care in their own home for 1-2 individuals. Personal caregiving model with stipend-based payment.",
    startupCosts: [
      { category: "Home Modifications", amount: "$2,000 - $10,000" },
      { category: "Shared Living Certification Training", amount: "$500 - $1,000" },
      { category: "Background Checks", amount: "$100 - $200" },
      { category: "Fire Safety Equipment", amount: "$500 - $1,500" },
      { category: "Furnishings for Individual", amount: "$2,000 - $5,000" },
      { category: "Insurance (umbrella policy)", amount: "$500 - $1,500/year" },
      { category: "Emergency Fund", amount: "$2,000 - $5,000" },
    ],
    totalStartup: "$7,600 - $24,200",
    monthlyOperating: "$500 - $1,200",
    revenueTimeline: "1-2 months to first stipend",
    breakEvenMonths: 1,
    scenario: {
      title: "Shared Living Provider Family in Toledo",
      description: "The Garcia family welcomed Marcus, a 28-year-old with Down syndrome, into their home. They receive a monthly stipend of $3,200 plus room & board payment of $850. Marcus has become part of their family over 4 years.",
      individuals: 1,
      monthlyRevenue: "$4,050",
      yearOneProjection: "$48,600 revenue, +$38,000 net",
    },
    pros: [
      "Very low startup costs",
      "Immediate income potential",
      "Meaningful family integration",
      "Tax benefits (room & board)",
    ],
    cons: [
      "24/7 responsibility",
      "Limited to 1-2 individuals",
      "Personal/professional boundaries",
      "Respite coverage essential",
    ],
    requirements: [
      "Shared Living certification through county board",
      "Home inspection approval",
      "All household members background checked",
      "Completed Shared Living training curriculum",
      "CPR/First Aid certification",
    ],
  },
  {
    id: "youth-housing",
    type: "Youth Housing",
    name: "Youth Housing Services",
    icon: GraduationCap,
    description: "Specialized housing and support services for youth aging out of foster care through Bridges, ILOH, and OHTF programs.",
    startupCosts: [
      { category: "Property Lease/Purchase", amount: "$30,000 - $80,000", note: "Or $1,500-$3,000/mo lease" },
      { category: "Unit Furnishings (4-8 units)", amount: "$15,000 - $35,000" },
      { category: "Safety & Security Systems", amount: "$3,000 - $8,000" },
      { category: "DODD/PCSA Certification", amount: "$2,000 - $5,000" },
      { category: "Staff Training (Trauma-Informed)", amount: "$3,000 - $8,000" },
      { category: "Initial Staffing (90 days)", amount: "$40,000 - $80,000" },
      { category: "Insurance (annual)", amount: "$8,000 - $18,000" },
      { category: "Working Capital (6 months)", amount: "$40,000 - $80,000" },
    ],
    totalStartup: "$141,000 - $314,000",
    monthlyOperating: "$20,000 - $45,000",
    revenueTimeline: "2-4 months to first payment",
    breakEvenMonths: 10,
    scenario: {
      title: "Bridges Housing in Franklin County",
      description: "Sarah partnered with Franklin County PCSA to provide housing for 6 youth aging out of foster care. With Bridges funding averaging $2,800/month per youth plus ILOH supplements, she achieved stable occupancy in 4 months.",
      individuals: 6,
      monthlyRevenue: "$19,200",
      yearOneProjection: "$230,400 revenue, +$28,000 net",
    },
    pros: [
      "Growing demand with aging-out population",
      "Multiple funding streams (Bridges, ILOH, OHTF)",
      "Strong county partnerships available",
      "Meaningful impact on young adults",
    ],
    cons: [
      "Complex multi-agency coordination",
      "Youth may have trauma histories",
      "Higher turnover than adult programs",
      "Intensive case management needed",
    ],
    requirements: [
      "DODD youth services certification",
      "PCSA/County Board agreements",
      "Trauma-informed care training",
      "Background checks all staff",
      "Independent living skills curriculum",
    ],
  },
  {
    id: "home-health",
    type: "Home Health",
    name: "Home Health & Home Care Agency",
    icon: Heart,
    description: "Licensed home health agencies and non-medical home care providing HCBS services through MCO contracts like Buckeye, Molina, and CareSource.",
    startupCosts: [
      { category: "ODH Licensing (HHA)", amount: "$15,000 - $35,000" },
      { category: "Office Space Setup", amount: "$5,000 - $15,000" },
      { category: "MCO Credentialing", amount: "$2,000 - $5,000" },
      { category: "EVV System Setup", amount: "$3,000 - $8,000" },
      { category: "Initial Staff Recruitment", amount: "$10,000 - $25,000" },
      { category: "Insurance (professional liability)", amount: "$15,000 - $35,000/year" },
      { category: "Medical Equipment & Supplies", amount: "$5,000 - $15,000" },
      { category: "Working Capital (6 months)", amount: "$50,000 - $120,000" },
    ],
    totalStartup: "$105,000 - $258,000",
    monthlyOperating: "$25,000 - $60,000",
    revenueTimeline: "3-6 months to first payment",
    breakEvenMonths: 12,
    scenario: {
      title: "Home Health Agency in Cincinnati",
      description: "Dr. Williams, an experienced RN, launched a home health agency contracting with Buckeye and Molina. Starting with skilled nursing visits and personal care services, she reached 50 active patients within 8 months.",
      individuals: 50,
      monthlyRevenue: "$45,000",
      yearOneProjection: "$540,000 revenue, +$65,000 net",
    },
    pros: [
      "Multiple payer sources (MCOs, Medicare, Medicaid)",
      "Growing demand with aging population",
      "Can serve DD and non-DD populations",
      "Scalable with flexible staffing",
      "MCO contracts provide steady referrals",
    ],
    cons: [
      "Complex multi-payer billing",
      "ODH licensing is rigorous",
      "RN supervision requirements",
      "Competitive market",
      "EVV compliance challenges",
    ],
    requirements: [
      "ODH Home Health Agency license",
      "Medicare/Medicaid certification",
      "MCO credentialing (Buckeye, Molina, etc.)",
      "RN supervisor on staff",
      "EVV-compliant system",
      "Background checks all staff",
    ],
  },
  {
    id: "medical-transportation",
    type: "Med Transport",
    name: "Medical Transportation (NEMT)",
    icon: Car,
    description: "Non-Emergency Medical Transportation services for Medicaid members through broker networks. Lower startup costs with steady demand.",
    startupCosts: [
      { category: "PUCO Certification", amount: "$2,000 - $5,000" },
      { category: "Commercial Auto Insurance", amount: "$8,000 - $20,000/year", note: "$1M+ liability" },
      { category: "Vehicles (1-3)", amount: "$15,000 - $45,000", note: "Used wheelchair-accessible" },
      { category: "Vehicle Modifications", amount: "$3,000 - $10,000", note: "Lifts, tie-downs" },
      { category: "Broker Credentialing", amount: "$500 - $1,500", note: "ModivCare, MTM, LogistiCare" },
      { category: "Driver Training & Certification", amount: "$1,000 - $3,000" },
      { category: "GPS/Dispatch System", amount: "$1,500 - $4,000" },
      { category: "Working Capital (3 months)", amount: "$10,000 - $25,000" },
    ],
    totalStartup: "$41,000 - $113,500",
    monthlyOperating: "$8,000 - $20,000",
    revenueTimeline: "2-4 months to first payment",
    breakEvenMonths: 6,
    scenario: {
      title: "NEMT Provider in Columbus",
      description: "Marcus started with 2 wheelchair-accessible vans, credentialing with ModivCare and MTM. Focusing on dialysis runs and day program transport, he completed 400 trips/month by month 6 at an average of $35/trip.",
      individuals: 80,
      monthlyRevenue: "$14,000",
      yearOneProjection: "$168,000 revenue, +$32,000 net",
    },
    pros: [
      "Lower startup costs than residential",
      "Steady demand from Medicaid benefit",
      "Scalable with additional vehicles",
      "Recurring trips (dialysis, day programs)",
      "Can add stretcher/wheelchair premium services",
    ],
    cons: [
      "Tight margins on broker rates",
      "High vehicle maintenance costs",
      "No-shows reduce profitability",
      "Payment delays (30-60 days)",
      "Insurance costs significant",
    ],
    requirements: [
      "PUCO for-hire vehicle certification",
      "Commercial auto insurance ($1M+ recommended)",
      "Vehicle safety inspections",
      "Driver BCI/FBI background checks",
      "CPR/First Aid certification for drivers",
      "Broker credentialing (ModivCare, MTM)",
    ],
  },
  {
    id: "adult-day",
    type: "Adult Day",
    name: "Adult Day Services Program",
    icon: Sun,
    description: "Community-based day programs providing supervision, activities, and skill building. Predictable revenue with economies of scale.",
    startupCosts: [
      { category: "Facility Lease/Purchase", amount: "$30,000 - $80,000", note: "Or $2,000-$5,000/mo lease" },
      { category: "Facility Renovations", amount: "$20,000 - $60,000", note: "ADA, fire safety" },
      { category: "Program Equipment & Supplies", amount: "$10,000 - $25,000" },
      { category: "Kitchen/Food Service Setup", amount: "$8,000 - $20,000" },
      { category: "Vehicle (accessible)", amount: "$35,000 - $55,000", note: "If providing transport" },
      { category: "DODD Certification", amount: "$5,000 - $12,000" },
      { category: "Initial Staffing (90 days)", amount: "$45,000 - $90,000" },
      { category: "Insurance (annual)", amount: "$10,000 - $25,000" },
      { category: "Working Capital (6 months)", amount: "$50,000 - $100,000" },
    ],
    totalStartup: "$213,000 - $467,000",
    monthlyOperating: "$30,000 - $65,000",
    revenueTimeline: "3-5 months to first payment",
    breakEvenMonths: 14,
    scenario: {
      title: "Adult Day Program in Youngstown",
      description: "Lisa converted a former daycare facility into an Adult Day Services program. With capacity for 30 participants and an average daily rate of $85, she reached 75% occupancy (22 daily attendees) by month 8.",
      individuals: 22,
      monthlyRevenue: "$37,400",
      yearOneProjection: "$448,800 revenue, +$42,000 net",
    },
    pros: [
      "Predictable daily attendance revenue",
      "Lower staffing costs than 24/7 programs",
      "Strong demand as workshop alternatives",
      "Multiple funding streams possible",
      "Can serve 20-50+ participants at scale",
    ],
    cons: [
      "Significant facility investment",
      "Transportation often expected",
      "Daytime staff recruitment challenges",
      "Weather/illness affects attendance",
      "Programming requires ongoing creativity",
    ],
    requirements: [
      "DODD Adult Day Services certification",
      "Licensed facility (fire, safety, ADA)",
      "Program director with DODD training",
      "Staff-to-participant ratios (1:6 to 1:8)",
      "Activity programming documentation",
      "Transportation plan if provided",
    ],
  },
  {
    id: "money-manager",
    type: "Money Manager",
    name: "Money Manager / Representative Payee",
    icon: Wallet,
    description: "Financial management services for individuals with DD including Representative Payee, ABLE accounts, and benefits coordination.",
    startupCosts: [
      { category: "SSA Representative Payee Registration", amount: "$0", note: "Free to apply" },
      { category: "Surety Bond", amount: "$300-$1,000", note: "Required, amount varies" },
      { category: "Liability Insurance", amount: "$500-$1,500/yr", note: "E&O coverage recommended" },
      { category: "Accounting Software", amount: "$300-$600/yr", note: "QuickBooks or similar" },
      { category: "Business Formation (LLC)", amount: "$99-$200", note: "Ohio filing fees" },
      { category: "Background Checks", amount: "$50-$100", note: "Initial screening" },
      { category: "Office Equipment/Setup", amount: "$500-$1,500", note: "Computer, printer, secure filing" },
      { category: "Professional Development", amount: "$200-$500", note: "Training and certifications" },
    ],
    totalStartup: "$1,900-$5,400",
    monthlyOperating: "$200-$800",
    revenueTimeline: "2-4 weeks after SSA approval",
    breakEvenMonths: 2,
    scenario: {
      title: "Growing Representative Payee Practice",
      description: "Part-time financial manager serving individuals with DD, managing SSI/SSDI benefits and ABLE accounts.",
      individuals: 15,
      monthlyRevenue: "$1,125-$1,500",
      yearOneProjection: "$13,500-$18,000",
    },
    pros: [
      "Very low startup costs",
      "Can operate part-time initially",
      "Steady recurring monthly income",
      "Minimal regulatory complexity vs. other provider types",
      "Can combine with other services",
      "High demand as family caregivers age",
    ],
    cons: [
      "Low per-client revenue ($75-$100/month)",
      "Requires meticulous record-keeping",
      "SSA audits require detailed documentation",
      "Fiduciary liability exposure",
      "Scale requires significant volume",
    ],
    requirements: [
      "SSA Representative Payee certification",
      "Surety bond (amount based on volume)",
      "Background check cleared",
      "Separate bank accounts for each client",
      "Annual SSA accounting reports",
      "Liability insurance recommended",
    ],
  },
];

export function AgencyFundingScenarios() {
  return (
    <CollapsiblePageSection
      title="Required Funding by Agency Type"
      description="Real-world startup costs and scenarios for different Ohio DD provider models"
      icon={<DollarSign className="h-5 w-5 text-green-600" />}
      defaultOpen={false}
    >
      <div className="px-4 md:px-8">
        <Tabs defaultValue="icf">
          <TabsList className="flex flex-wrap h-auto gap-1.5 w-full justify-start">
            {FUNDING_SCENARIOS.map((scenario) => {
              const IconComponent = scenario.icon;
              const iconColorMap: Record<string, string> = {
                'icf': 'text-green-500',
                'group-home': 'text-blue-500',
                'shared-living': 'text-orange-500',
                'independent': 'text-purple-500',
                'agency': 'text-pink-500',
                'youth-housing': 'text-teal-500',
                'home-health': 'text-red-500',
                'medical-transportation': 'text-amber-500',
                'adult-day': 'text-yellow-500',
                'money-manager': 'text-emerald-500',
              };
              const iconColor = iconColorMap[scenario.id] || 'text-primary';
              return (
                <TabsTrigger 
                  key={scenario.id} 
                  value={scenario.id} 
                  className="text-[9px] sm:text-[10px] md:text-xs px-2 py-1.5 flex items-center gap-1 whitespace-nowrap"
                >
                  <IconComponent className={`h-3 w-3 shrink-0 ${iconColor}`} />
                  <span className="truncate max-w-[60px] sm:max-w-none" title={scenario.type}>{scenario.type}</span>
                </TabsTrigger>
              );
            })}
          </TabsList>

          {FUNDING_SCENARIOS.map((scenario) => {
            const IconComponent = scenario.icon;
            return (
              <TabsContent key={scenario.id} value={scenario.id} className="space-y-4 mt-4">
                {/* Header */}
                <div className="flex items-start gap-3">
                  <div className="p-3 rounded-lg bg-primary/10">
                    <IconComponent className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">{scenario.name}</h3>
                    <p className="text-sm text-muted-foreground">{scenario.description}</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  {/* Startup Costs */}
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-green-600" />
                        Startup Costs Breakdown
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {scenario.startupCosts.map((cost, idx) => (
                          <div key={idx} className="flex justify-between items-start text-sm py-1 border-b last:border-0">
                            <div>
                              <span>{cost.category}</span>
                              {cost.note && (
                                <p className="text-xs text-muted-foreground">{cost.note}</p>
                              )}
                            </div>
                            <span className="font-mono text-xs whitespace-nowrap">{cost.amount}</span>
                          </div>
                        ))}
                        <div className="flex justify-between pt-2 font-semibold border-t-2">
                          <span>Total Startup</span>
                          <span className="text-green-600">{scenario.totalStartup}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Scenario Example */}
                  <Card className="border-primary/30 bg-primary/5">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Briefcase className="h-4 w-4 text-primary" />
                        Real Example Scenario
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <h4 className="font-semibold text-sm mb-2">{scenario.scenario.title}</h4>
                      <p className="text-sm text-muted-foreground mb-3">{scenario.scenario.description}</p>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="p-2 bg-background rounded">
                          <span className="text-muted-foreground block text-xs">Individuals Served</span>
                          <span className="font-semibold">{scenario.scenario.individuals}</span>
                        </div>
                        <div className="p-2 bg-background rounded">
                          <span className="text-muted-foreground block text-xs">Monthly Revenue</span>
                          <span className="font-semibold text-green-600">{scenario.scenario.monthlyRevenue}</span>
                        </div>
                      </div>
                      <div className="mt-2 p-2 bg-background rounded text-sm">
                        <span className="text-muted-foreground block text-xs">Year One Projection</span>
                        <span className="font-semibold">{scenario.scenario.yearOneProjection}</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <DollarSign className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">Monthly Operating</p>
                    <p className="font-semibold text-sm">{scenario.monthlyOperating}</p>
                  </div>
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <Clock className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">Time to First Payment</p>
                    <p className="font-semibold text-sm">{scenario.revenueTimeline}</p>
                  </div>
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <TrendingUp className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">Break-Even</p>
                    <p className="font-semibold text-sm">{scenario.breakEvenMonths} months</p>
                  </div>
                </div>

                {/* Pros, Cons, Requirements */}
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="pros-cons">
                    <AccordionTrigger>Pros & Cons</AccordionTrigger>
                    <AccordionContent>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <h4 className="font-semibold text-sm text-green-600 mb-2 flex items-center gap-1">
                            <CheckCircle2 className="h-4 w-4" /> Advantages
                          </h4>
                          <ul className="space-y-1">
                            {scenario.pros.map((pro, idx) => (
                              <li key={idx} className="text-sm flex items-start gap-2">
                                <CheckCircle2 className="h-3 w-3 text-green-500 mt-1 shrink-0" />
                                {pro}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-semibold text-sm text-orange-600 mb-2 flex items-center gap-1">
                            <AlertTriangle className="h-4 w-4" /> Challenges
                          </h4>
                          <ul className="space-y-1">
                            {scenario.cons.map((con, idx) => (
                              <li key={idx} className="text-sm flex items-start gap-2">
                                <AlertTriangle className="h-3 w-3 text-orange-500 mt-1 shrink-0" />
                                {con}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="requirements">
                    <AccordionTrigger>Key Requirements</AccordionTrigger>
                    <AccordionContent>
                      <ul className="space-y-1">
                        {scenario.requirements.map((req, idx) => (
                          <li key={idx} className="text-sm flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">{idx + 1}</Badge>
                            {req}
                          </li>
                        ))}
                      </ul>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </TabsContent>
            );
          })}
        </Tabs>
      </div>
    </CollapsiblePageSection>
  );
}
