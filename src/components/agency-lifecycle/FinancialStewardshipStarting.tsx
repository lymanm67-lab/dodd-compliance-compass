import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  DollarSign,
  TrendingUp,
  Clock,
  AlertTriangle,
  Calculator,
  PiggyBank,
  CheckCircle2,
  Info,
  ChevronDown,
  Volume2,
  VolumeX,
  Square,
  CheckSquare,
  Lightbulb,
  Users,
  FileText,
  Target,
  XCircle,
  CheckCircle,
  Banknote,
  Building2,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { speakText, stopSpeaking } from "@/lib/speechUtils";
import { cn } from "@/lib/utils";
import { useProviderSelection, ProviderTypeId } from "@/contexts/ProviderSelectionContext";
import type { ServiceProviderTypeId } from "@/constants/providerTypes";
import { PROVIDER_PITFALLS, PROVIDER_CHECKLISTS } from "@/data/providerSpecificFinancialData";

const TTS_SCRIPT = `Financial Stewardship is critical for new agency owners. Many agencies fail not from lack of clients, but from cash flow problems.

The biggest challenge? Ohio Medicaid and MCOs pay on 60 to 90 day cycles. This means you'll provide services for weeks before seeing your first payment.

Before launching, you need reserves to cover: staff payroll for 3 months, insurance premiums, rent and utilities, training costs, and administrative expenses.

Use the Reserve Calculator below to estimate your specific needs. A general rule: plan for 4 to 6 months of operating expenses before receiving consistent revenue.

Understanding unit rates is also crucial. Know exactly what Medicaid pays for each service you'll provide, and calculate your profit margin after staff wages and overhead.`;

const PITFALLS_TTS = `Here are the most dangerous financial pitfalls that sink new Ohio agencies.

Pitfall one: Underestimating the Cash Flow Gap. This is the number one killer. You provide services in January, but won't see payment until March or April. Many owners don't realize they need 3 to 4 months of expenses saved before launching.

Pitfall two: Not Understanding Unit Rates. If Medicaid pays 25 dollars per hour for a service, and you pay your DSP 15 dollars per hour, your margin seems like 10 dollars. But add employer taxes, insurance, overhead, and admin time, and your actual margin might be only 2 to 3 dollars per hour.

Pitfall three: Credit Card Dependency. Some owners use credit cards to bridge cash flow gaps. With 20 to 25 percent interest rates, this can quickly spiral into unmanageable debt.

Pitfall four: Payroll Tax Surprises. New business owners often forget that employer payroll taxes add 15 to 20 percent on top of wages. A 15 dollar per hour employee actually costs you 17 to 18 dollars per hour.

Pitfall five: Insurance Timing. Many insurance policies require quarterly or annual payments. A 12 thousand dollar annual premium isn't 1 thousand per month, it might be 12 thousand due immediately.

The solution? Use our Reserve Calculator, plan for the worst case, and always have more saved than you think you need.`;

interface ReserveEstimate {
  monthlyPayroll: number;
  monthlyOverhead: number;
  startupCosts: number;
}

const CHECKLIST_STORAGE_KEY = "financial-stewardship-starting-checklist";

const PLANNING_CHECKLIST = [
  "Calculate 4-6 months operating expenses as reserve",
  "Research unit rates for your planned services",
  "Understand MCO payment timelines in your county",
  "Factor employer payroll taxes into labor costs",
  "Plan for insurance premiums (often paid quarterly)",
  "Budget for initial training and certification costs",
  "Account for background check fees per employee",
  "Reserve funds for unexpected delays in credentialing",
];

// Provider-specific scenarios
const PROVIDER_SCENARIOS: Record<ServiceProviderTypeId, {
  scenarios: typeof DEFAULT_SCENARIOS;
  ttsScript: string;
}> = {
  "group-home": {
    scenarios: [
      {
        id: "careful-planner",
        title: "The Careful Planner",
        icon: Target,
        outcome: "success",
        savings: "$150,000",
        timeline: "3 years saving",
        summary: "David saved diligently and purchased a compliant home before opening with 4 residents.",
        details: [
          "Saved $150K over 3 years while working as a DSP supervisor",
          "Purchased home meeting all fire/safety codes upfront",
          "Started with 4 residents, hired 6 DSPs for 24/7 coverage",
          "Reserve covered 90-day payment gap plus home repairs",
          "Profitable after 14 months, now owns 2 group homes",
        ],
        lesson: "Group homes require significant upfront capital for property and 24/7 staffing. Patient preparation is essential.",
      },
      {
        id: "under-funded",
        title: "The Under-Funded Launch",
        icon: AlertTriangle,
        outcome: "warning",
        savings: "$50,000",
        timeline: "1 year saving",
        summary: "Michelle rushed to open a group home with minimal reserves.",
        details: [
          "Only $50K saved, leased property requiring modifications",
          "Unexpected fire code upgrades cost $25K",
          "24/7 staffing costs depleted savings in 6 weeks",
          "Had to take emergency loan at 18% interest",
          "Survived but still paying off debt 2 years later",
        ],
        lesson: "Group home overhead is high. Plan for $100K+ in reserves to cover property, staffing, and 90-day payment gaps.",
      },
      {
        id: "over-extended",
        title: "The Over-Extended Borrower",
        icon: Banknote,
        outcome: "danger",
        savings: "$200,000 loan",
        timeline: "Immediate launch",
        summary: "Robert borrowed heavily to open two group homes simultaneously.",
        details: [
          "Took $200K loan to open 2 homes with 8 residents each",
          "Hired 16 DSPs before any revenue",
          "DODD certification delays pushed revenue back 4 months",
          "Loan payments of $4K/month strained cash flow",
          "Had to close one home and downsize to survive",
        ],
        lesson: "Start with one home, prove the model, then expand. Multi-site launches multiply risk.",
      },
    ],
    ttsScript: "Let me walk you through financial scenarios specific to Group Home providers. Scenario one: David saved 150 thousand dollars over 3 years. He purchased a compliant home upfront and started with 4 residents and 6 DSPs for 24/7 coverage. His reserve covered the 90-day payment gap comfortably. Scenario two: Michelle rushed with only 50 thousand in savings. Unexpected fire code upgrades and 24/7 staffing costs depleted her savings in 6 weeks. She survived but is still paying off emergency loans. Scenario three: Robert borrowed 200 thousand to open two homes simultaneously. DODD certification delays pushed revenue back 4 months, and he had to close one home to survive. The lesson? Group homes require significant capital—plan for at least 100 thousand in reserves.",
  },
  "icf": {
    scenarios: [
      {
        id: "careful-planner",
        title: "The Careful Planner",
        icon: Target,
        outcome: "success",
        savings: "$300,000",
        timeline: "5 years saving + investors",
        summary: "Jennifer combined personal savings with investors to launch a properly funded ICF.",
        details: [
          "Saved $100K personally, raised $200K from 2 investors",
          "Purchased facility meeting all ICF requirements",
          "Hired administrator, nursing staff, and DSPs before opening",
          "6-month runway covered Medicare/Medicaid certification timeline",
          "Profitable after 18 months, now expanding to 16 beds",
        ],
        lesson: "ICFs require substantial capital. Partnership or investor funding is often necessary for proper launch.",
      },
      {
        id: "under-funded",
        title: "The Under-Funded Launch",
        icon: AlertTriangle,
        outcome: "warning",
        savings: "$100,000",
        timeline: "2 years saving",
        summary: "Marcus underestimated the capital needs of an ICF facility.",
        details: [
          "Only $100K saved for an 8-bed ICF",
          "Facility modifications cost $60K more than budgeted",
          "Medicare certification took 8 months, not 4",
          "Had to bring in emergency investor at unfavorable terms",
          "Lost 40% equity to survive the cash crunch",
        ],
        lesson: "ICF certification timelines are unpredictable. Budget for 8-12 months with no revenue.",
      },
      {
        id: "over-extended",
        title: "The Over-Extended Borrower",
        icon: Banknote,
        outcome: "danger",
        savings: "$500,000 loan",
        timeline: "Immediate launch",
        summary: "A partnership borrowed heavily for a large ICF that never reached capacity.",
        details: [
          "Took $500K loan for a 16-bed facility",
          "Only filled 6 beds in first year due to referral challenges",
          "Nursing and admin costs remained high regardless of census",
          "Monthly loan payments of $8K stressed operations",
          "Partnership dissolved, facility sold at loss",
        ],
        lesson: "ICF revenue depends on census. Start smaller or ensure referral pipelines before launching.",
      },
    ],
    ttsScript: "Let me walk you through financial scenarios specific to ICF providers. Scenario one: Jennifer combined 100 thousand in personal savings with 200 thousand from investors. Her 6-month runway covered the lengthy Medicare and Medicaid certification timeline. Scenario two: Marcus had only 100 thousand and underestimated costs. Certification took 8 months, and he lost 40% equity bringing in an emergency investor. Scenario three: A partnership borrowed 500 thousand for a 16-bed facility but only filled 6 beds in the first year. They dissolved and sold at a loss. The lesson? ICFs require substantial capital and reliable referral pipelines before launch.",
  },
  "shared-living": {
    scenarios: [
      {
        id: "careful-planner",
        title: "The Careful Planner",
        icon: Target,
        outcome: "success",
        savings: "$25,000",
        timeline: "1 year saving",
        summary: "Lisa transitioned from being a DSP to hosting one individual in her certified home.",
        details: [
          "Saved $25K while working as a DSP for 8 years",
          "Home already suitable, minimal modifications needed",
          "Started with 1 individual she knew from previous work",
          "Low overhead meant 60-day payment gap was manageable",
          "Profitable within 4 months, added 2nd individual at year 2",
        ],
        lesson: "Shared Living has lower startup costs but still requires reserves for the payment gap and emergencies.",
      },
      {
        id: "under-funded",
        title: "The Under-Funded Launch",
        icon: AlertTriangle,
        outcome: "warning",
        savings: "$5,000",
        timeline: "3 months saving",
        summary: "Kevin started Shared Living with almost no reserves.",
        details: [
          "Only $5K saved, assumed income would come quickly",
          "Home modifications for accessibility cost $8K unexpected",
          "First payment didn't arrive for 75 days",
          "Had to use credit cards for groceries and utilities",
          "Stabilized but learned the hard way about cash flow",
        ],
        lesson: "Even low-cost models need reserves. Plan for at least $15-20K for Shared Living startup.",
      },
      {
        id: "over-extended",
        title: "The Over-Extended Host",
        icon: Banknote,
        outcome: "danger",
        savings: "$40,000 loan",
        timeline: "Immediate launch",
        summary: "A couple borrowed to renovate their home for 3 individuals but faced challenges.",
        details: [
          "Took $40K loan for home renovations and accessibility",
          "Planned for 3 individuals but only matched with 1",
          "County Board referral process took 6 months",
          "Loan payments stressed budget with only 1 resident's income",
          "Eventually downsized loan and adjusted expectations",
        ],
        lesson: "Don't over-build capacity before securing referrals. Start with what you can support.",
      },
    ],
    ttsScript: "Let me walk you through financial scenarios specific to Shared Living providers. Scenario one: Lisa saved 25 thousand over one year. Her home needed minimal modifications, and she started with one individual she knew. Profitable within 4 months. Scenario two: Kevin started with only 5 thousand. Unexpected accessibility modifications cost 8 thousand, and he had to use credit cards until his first payment arrived at day 75. Scenario three: A couple borrowed 40 thousand for renovations expecting 3 individuals, but only matched with 1 for 6 months. The lesson? Even Shared Living needs 15 to 20 thousand in reserves minimum.",
  },
  "independent": {
    scenarios: [
      {
        id: "careful-planner",
        title: "The Careful Planner",
        icon: Target,
        outcome: "success",
        savings: "$8,000",
        timeline: "6 months saving",
        summary: "Angela saved while working part-time and transitioned to Independent Provider status smoothly.",
        details: [
          "Saved $8K while working part-time as a caregiver",
          "Completed all certifications before leaving W-2 job",
          "Started with 2 clients through County Board referrals",
          "Minimal overhead—no office, no employees",
          "Profitable from month 1, grew to 5 clients by year end",
        ],
        lesson: "Independent Providers have the lowest startup costs but must budget for certification fees and the payment gap.",
      },
      {
        id: "under-funded",
        title: "The Under-Funded Launch",
        icon: AlertTriangle,
        outcome: "warning",
        savings: "$1,500",
        timeline: "No savings",
        summary: "Marcus quit his job to become an Independent Provider with almost nothing saved.",
        details: [
          "Only $1,500 in savings when he quit his job",
          "Certification costs were $800, leaving little buffer",
          "First client didn't start for 3 weeks",
          "First payment didn't arrive for 65 days after service",
          "Had to borrow from family to cover rent",
        ],
        lesson: "Even with low overhead, plan for 2-3 months of personal expenses before first payment arrives.",
      },
      {
        id: "over-extended",
        title: "The Over-Extended Provider",
        icon: Banknote,
        outcome: "danger",
        savings: "$15,000 loan",
        timeline: "Immediate expansion",
        summary: "An Independent Provider borrowed to hire staff and expand too quickly.",
        details: [
          "Took $15K loan to hire 2 employees and become an agency",
          "Employees' hours were inconsistent—fewer than expected",
          "Cash flow couldn't support payroll plus loan payments",
          "Had to let employees go and return to solo work",
          "Still paying off the loan 18 months later",
        ],
        lesson: "Grow organically. Don't borrow to expand until you have consistent revenue and client demand.",
      },
    ],
    ttsScript: "Let me walk you through financial scenarios specific to Independent Providers. Scenario one: Angela saved 8 thousand over 6 months. She started with 2 clients and minimal overhead—profitable from month one. Scenario two: Marcus quit his job with only 1,500 dollars. After certification costs, he had almost nothing left and had to borrow from family while waiting 65 days for his first payment. Scenario three: A provider borrowed 15 thousand to hire staff and expand quickly, but inconsistent hours meant they couldn't cover payroll and loan payments. The lesson? Even with low overhead, save 2 to 3 months of personal expenses before starting.",
  },
  "agency-nonmed": {
    scenarios: [
      {
        id: "careful-planner",
        title: "The Careful Planner",
        icon: Target,
        outcome: "success",
        savings: "$80,000",
        timeline: "2 years saving",
        summary: "Maria saved diligently before launching with 3 clients and 2 part-time DSPs.",
        details: [
          "Saved $80K over 2 years while working full-time",
          "Started small: 3 clients, 2 part-time DSPs",
          "Reserve covered 90-day payment gap comfortably",
          "Profitable after 8 months",
          "Now has 12 clients and 8 staff",
        ],
        lesson: "Patient preparation pays off. Starting small with adequate reserves reduces stress and risk.",
      },
      {
        id: "under-funded",
        title: "The Under-Funded Launch",
        icon: AlertTriangle,
        outcome: "warning",
        savings: "$20,000",
        timeline: "6 months saving",
        summary: "James launched quickly with minimal savings, hoping to grow fast.",
        details: [
          "Only $20K saved, eager to start",
          "Signed 5 clients immediately",
          "Ran out of money at month 3",
          "Had to borrow $30K from family",
          "Almost closed, but survived",
        ],
        lesson: "Insufficient reserves create crisis. James says he should have saved at least $50K more.",
      },
      {
        id: "over-extended",
        title: "The Over-Extended Borrower",
        icon: Banknote,
        outcome: "danger",
        savings: "$100,000 loan",
        timeline: "Immediate launch",
        summary: "Sarah took a large loan to launch big, but overhead overwhelmed revenue.",
        details: [
          "Took $100K loan to launch with 10 clients",
          "High overhead: office, vehicles, 12 staff",
          "Loan payments stressed cash flow",
          "Revenue couldn't cover expenses + debt",
          "Had to downsize to 5 clients",
        ],
        lesson: "Debt adds pressure. Start lean and grow organically rather than borrowing to scale quickly.",
      },
    ],
    ttsScript: "Let me walk you through financial scenarios for Agency Providers. Scenario one: Maria saved 80 thousand dollars over 2 years. She started with 3 clients and 2 part-time DSPs. Her reserve covered the 90-day payment gap comfortably, and she's profitable after 8 months. Scenario two: James started with only 20 thousand, hoping to grow quickly. He ran out of money at month 3 and had to borrow from family. Scenario three: Sarah took a 100 thousand dollar loan to launch big with 10 clients. Overhead overwhelmed revenue, and she had to downsize to survive. The lesson? Start lean and save more than you think you need.",
  },
  "home-health": {
    scenarios: [
      {
        id: "careful-planner",
        title: "The Careful Planner",
        icon: Target,
        outcome: "success",
        savings: "$60,000",
        timeline: "18 months saving",
        summary: "Patricia combined nursing experience with careful financial planning.",
        details: [
          "Saved $60K while working as a home health nurse",
          "Obtained ODH licensure and MCO contracts before launch",
          "Started with 5 clients through existing MCO relationships",
          "Hired 3 nurses on per-visit basis to manage costs",
          "Profitable within 6 months due to faster MCO payments",
        ],
        lesson: "MCO contracts often pay faster than waiver services. Build relationships before launching.",
      },
      {
        id: "under-funded",
        title: "The Under-Funded Launch",
        icon: AlertTriangle,
        outcome: "warning",
        savings: "$25,000",
        timeline: "8 months saving",
        summary: "A nurse practitioner underestimated home health startup costs.",
        details: [
          "Only $25K saved, expected quick MCO payments",
          "ODH licensure and CAQH enrollment took 4 months",
          "Had to hire per-visit nurses before having clients",
          "MCO credentialing delays pushed revenue back further",
          "Survived by working PRN nursing shifts on the side",
        ],
        lesson: "Home health has faster payments but lengthy credentialing. Budget for 4-6 months without revenue.",
      },
      {
        id: "over-extended",
        title: "The Over-Extended Agency",
        icon: Banknote,
        outcome: "danger",
        savings: "$120,000 loan",
        timeline: "Immediate launch",
        summary: "A partnership borrowed heavily for a full-service home health agency.",
        details: [
          "Took $120K loan for skilled nursing, PT, OT, and aide services",
          "Hired clinical director, office staff, and field nurses",
          "MCO contracts took 6 months longer than expected",
          "Fixed overhead burned cash while waiting for clients",
          "Had to eliminate skilled services and focus on aide-only",
        ],
        lesson: "Start with core services you can staff flexibly. Add specialized services as revenue grows.",
      },
    ],
    ttsScript: "Let me walk you through financial scenarios specific to Home Health providers. Scenario one: Patricia saved 60 thousand and obtained ODH licensure and MCO contracts before launch. She started with 5 clients and was profitable within 6 months. Scenario two: A nurse practitioner had only 25 thousand. ODH licensure and CAQH enrollment took 4 months, and MCO credentialing pushed revenue back further. She survived by working PRN shifts. Scenario three: A partnership borrowed 120 thousand for full-service home health. MCO contracts took 6 months longer than expected, and they had to eliminate services to survive. The lesson? Budget for 4 to 6 months without revenue during credentialing.",
  },
  "youth-housing": {
    scenarios: [
      {
        id: "careful-planner",
        title: "The Careful Planner",
        icon: Target,
        outcome: "success",
        savings: "$90,000",
        timeline: "2.5 years saving",
        summary: "A former PCSA caseworker saved and built relationships before launching youth housing.",
        details: [
          "Saved $90K while working as PCSA caseworker",
          "Built relationships with county JFS and PCSA before leaving",
          "Purchased and renovated home meeting all requirements",
          "Had 3 youth referrals lined up before certification complete",
          "Profitable within 10 months, expanded to 2nd home at year 2",
        ],
        lesson: "Youth housing success depends on PCSA relationships. Build referral network before launching.",
      },
      {
        id: "under-funded",
        title: "The Under-Funded Launch",
        icon: AlertTriangle,
        outcome: "warning",
        savings: "$35,000",
        timeline: "1 year saving",
        summary: "A well-intentioned provider underestimated youth housing costs.",
        details: [
          "Only $35K saved for youth housing startup",
          "Home needed $20K in modifications for safety compliance",
          "PCSA certification took 5 months",
          "First youth placement didn't happen for 3 months after cert",
          "Had to take second mortgage to survive 8-month revenue gap",
        ],
        lesson: "Youth housing has variable placement timelines. Plan for 6+ months without revenue after certification.",
      },
      {
        id: "over-extended",
        title: "The Over-Extended Provider",
        icon: Banknote,
        outcome: "danger",
        savings: "$150,000 loan",
        timeline: "Immediate launch",
        summary: "An organization borrowed heavily for multiple youth housing sites.",
        details: [
          "Took $150K loan to open 3 youth housing locations",
          "Staffing for 24/7 coverage across sites was $30K/month",
          "PCSA placements came slower than projected",
          "Only 40% occupancy in first year",
          "Had to close 2 sites and consolidate to survive",
        ],
        lesson: "Youth housing placements are unpredictable. Prove one site works before expanding.",
      },
    ],
    ttsScript: "Let me walk you through financial scenarios specific to Youth Housing providers. Scenario one: A former PCSA caseworker saved 90 thousand and built county relationships before leaving. With 3 referrals lined up, they were profitable within 10 months. Scenario two: A provider had only 35 thousand. After modifications and a 5-month certification process, the first placement didn't happen for 3 more months. They took a second mortgage to survive. Scenario three: An organization borrowed 150 thousand for 3 sites but only reached 40% occupancy in year one and had to close 2 sites. The lesson? Prove one site works before expanding, and plan for 6+ months without revenue.",
  },
  "money-manager": {
    scenarios: [
      {
        id: "careful-planner",
        title: "The Careful Planner",
        icon: Target,
        outcome: "success",
        savings: "$15,000",
        timeline: "8 months saving",
        summary: "A former social worker transitioned to money management with modest savings.",
        details: [
          "Saved $15K while working as a social worker",
          "Obtained bonding and insurance before marketing services",
          "Started with 5 clients through SSA rep payee designation",
          "Low overhead—home office, basic software",
          "Profitable within 3 months, now manages for 25 individuals",
        ],
        lesson: "Money management has low startup costs but requires trust and bonding. Build slowly with referrals.",
      },
      {
        id: "under-funded",
        title: "The Under-Funded Launch",
        icon: AlertTriangle,
        outcome: "warning",
        savings: "$3,000",
        timeline: "2 months saving",
        summary: "A provider underestimated bonding and insurance costs.",
        details: [
          "Only $3K saved, thought startup would be minimal",
          "Surety bond cost $2K, professional liability another $1.5K",
          "SSA rep payee application took 3 months",
          "Had to continue part-time work while building client base",
          "Stabilized but growth was slower than expected",
        ],
        lesson: "Budget $10-15K minimum for bonding, insurance, software, and the SSA approval timeline.",
      },
      {
        id: "over-extended",
        title: "The Over-Extended Manager",
        icon: Banknote,
        outcome: "danger",
        savings: "$30,000 loan",
        timeline: "Immediate expansion",
        summary: "A money manager borrowed to hire staff and scale quickly.",
        details: [
          "Took $30K loan to hire 2 staff and lease office space",
          "Client growth was slower than projected",
          "Monthly fee income couldn't cover overhead + loan payments",
          "Staff turnover created compliance gaps",
          "Had to downsize to solo operation and sublease office",
        ],
        lesson: "Scale gradually as client base grows. Money management is relationship-based—growth takes time.",
      },
    ],
    ttsScript: "Let me walk you through financial scenarios specific to Money Manager providers. Scenario one: A former social worker saved 15 thousand. With low overhead and 5 initial clients, they were profitable within 3 months. Scenario two: A provider had only 3 thousand and didn't account for 2 thousand in bonding and 1.5 thousand in insurance. SSA approval took 3 months, requiring part-time work on the side. Scenario three: A money manager borrowed 30 thousand to hire staff quickly, but slow client growth couldn't cover overhead. They had to return to solo operation. The lesson? Budget 10 to 15 thousand minimum and scale gradually.",
  },
  "medical-transport": {
    scenarios: [
      {
        id: "careful-planner",
        title: "The Careful Planner",
        icon: Target,
        outcome: "success",
        savings: "$75,000",
        timeline: "2 years saving",
        summary: "A former driver saved and planned vehicle purchases strategically.",
        details: [
          "Saved $75K over 2 years while driving for another NEMT company",
          "Purchased 2 wheelchair-accessible vehicles outright",
          "Obtained PUCO authority and MCO contracts before launch",
          "Started with 3 steady clients from hospital discharge program",
          "Profitable within 5 months, now operates 5 vehicles",
        ],
        lesson: "Vehicle costs are highest NEMT expense. Buying outright or leasing strategically reduces risk.",
      },
      {
        id: "under-funded",
        title: "The Under-Funded Launch",
        icon: AlertTriangle,
        outcome: "warning",
        savings: "$20,000",
        timeline: "6 months saving",
        summary: "A provider underestimated vehicle and insurance costs.",
        details: [
          "Only $20K saved, financed one vehicle at high interest",
          "Commercial auto insurance cost $800/month per vehicle",
          "PUCO authority took 4 months to obtain",
          "MCO credentialing added another 3 months",
          "Personal savings depleted before first trip payment arrived",
        ],
        lesson: "NEMT has high fixed costs. Plan for 6+ months of vehicle payments and insurance before revenue.",
      },
      {
        id: "over-extended",
        title: "The Over-Extended Fleet",
        icon: Banknote,
        outcome: "danger",
        savings: "$150,000 loan",
        timeline: "Immediate launch",
        summary: "A partnership borrowed heavily for a large vehicle fleet.",
        details: [
          "Took $150K loan for 6 vehicles and 8 drivers",
          "Monthly expenses: $12K vehicles, $5K insurance, $25K labor",
          "MCO trip volume was 40% of projections",
          "Vehicles sat idle while loan payments continued",
          "Had to sell 4 vehicles at loss and downsize to 2",
        ],
        lesson: "Match fleet size to contracted trip volume. Don't scale until you have guaranteed trips.",
      },
    ],
    ttsScript: "Let me walk you through financial scenarios specific to Medical Transportation providers. Scenario one: A former driver saved 75 thousand and purchased 2 wheelchair-accessible vehicles outright. With MCO contracts secured before launch, they were profitable within 5 months. Scenario two: A provider had only 20 thousand and financed a vehicle at high interest. Between commercial insurance at 800 dollars per month and 7 months of credentialing, savings were depleted before the first payment. Scenario three: A partnership borrowed 150 thousand for 6 vehicles, but MCO trip volume was only 40% of projections. They sold 4 vehicles at a loss. The lesson? Match fleet size to contracted trip volume before scaling.",
  },
  "adult-day": {
    scenarios: [
      {
        id: "careful-planner",
        title: "The Careful Planner",
        icon: Target,
        outcome: "success",
        savings: "$120,000",
        timeline: "3 years saving",
        summary: "An experienced activities director saved and planned a compliant facility.",
        details: [
          "Saved $120K over 3 years while directing activities at nursing home",
          "Leased commercial space meeting all ODH requirements",
          "Built out facility with accessibility and programming areas",
          "Established MCO contracts and waiver provider status before opening",
          "Profitable at 60% capacity within 12 months",
        ],
        lesson: "Adult day has high facility costs but predictable daily rates. Location and accessibility are key.",
      },
      {
        id: "under-funded",
        title: "The Under-Funded Launch",
        icon: AlertTriangle,
        outcome: "warning",
        savings: "$40,000",
        timeline: "1 year saving",
        summary: "A provider underestimated facility build-out and licensing costs.",
        details: [
          "Only $40K saved for adult day center",
          "Commercial lease required $15K deposit",
          "ODH compliance modifications cost $35K unexpected",
          "Licensing took 6 months, delaying revenue",
          "Had to bring in investor at unfavorable terms to complete build-out",
        ],
        lesson: "Adult day facility costs are substantial. Budget $100K+ for lease, build-out, and licensing runway.",
      },
      {
        id: "over-extended",
        title: "The Over-Extended Center",
        icon: Banknote,
        outcome: "danger",
        savings: "$200,000 loan",
        timeline: "Immediate launch",
        summary: "An organization borrowed heavily for a large-capacity center.",
        details: [
          "Took $200K loan for 40-person capacity center",
          "Monthly fixed costs: $15K rent, $8K utilities, $20K staff",
          "Enrollment reached only 15 participants in year one",
          "Daily rate revenue couldn't cover fixed overhead",
          "Had to relocate to smaller space and rebuild",
        ],
        lesson: "Start with modest capacity. Adult day enrollment builds slowly through referrals and reputation.",
      },
    ],
    ttsScript: "Let me walk you through financial scenarios specific to Adult Day Services. Scenario one: An activities director saved 120 thousand over 3 years. They leased compliant commercial space and were profitable at 60% capacity within 12 months. Scenario two: A provider had only 40 thousand. Between the lease deposit and 35 thousand in unexpected ODH modifications, they had to bring in an investor at unfavorable terms. Scenario three: An organization borrowed 200 thousand for a 40-person center but only enrolled 15 participants in year one. They relocated to a smaller space. The lesson? Start with modest capacity—adult day enrollment builds slowly through reputation.",
  },
  "vocational-hab": {
    scenarios: [
      {
        id: "careful-planner",
        title: "The Steady Builder",
        icon: Target,
        outcome: "success",
        savings: "$60,000",
        timeline: "2 years saving",
        summary: "A former job coach built employer partnerships before launching.",
        details: [
          "Saved $60K over 2 years while working as a job coach",
          "Secured 3 employer partnerships with job sites before opening",
          "Started with 8 participants in community-based settings",
          "Low overhead—no facility needed for community-based model",
          "Profitable within 6 months due to lean operations",
        ],
        lesson: "Vocational Hab can start lean with community-based models. Employer partnerships are your foundation.",
      },
      {
        id: "under-funded",
        title: "The Under-Funded Launch",
        icon: AlertTriangle,
        outcome: "warning",
        savings: "$15,000",
        timeline: "6 months saving",
        summary: "A provider launched without employer partnerships or referral pipeline.",
        details: [
          "Only $15K saved, assumed referrals would come quickly",
          "No established employer relationships for job sites",
          "Spent 4 months building partnerships with zero revenue",
          "Transportation costs for community-based services depleted savings",
          "Had to take part-time work while building the program",
        ],
        lesson: "Build employer partnerships and referral pipelines BEFORE launching. Revenue depends on placements.",
      },
      {
        id: "over-extended",
        title: "The Facility Trap",
        icon: Banknote,
        outcome: "danger",
        savings: "$100,000 loan",
        timeline: "Immediate launch",
        summary: "A provider leased a training center before building enrollment.",
        details: [
          "Borrowed $100K for a dedicated vocational training facility",
          "Monthly rent $3K plus utilities and equipment",
          "Only enrolled 6 participants in first year",
          "Facility sat half-empty while fixed costs drained reserves",
          "Pivoted to community-based model after 18 months of losses",
        ],
        lesson: "Start community-based. A facility is a Phase 2 investment after you have consistent enrollment.",
      },
    ],
    ttsScript: "Let me walk you through financial scenarios specific to Vocational Habilitation. Scenario one: A former job coach saved 60 thousand and built employer partnerships before launching. With community-based services and low overhead, they were profitable in 6 months. Scenario two: A provider launched with only 15 thousand and no employer relationships. It took 4 months to build partnerships with zero revenue. Scenario three: A provider borrowed 100 thousand for a training facility but only enrolled 6 participants. They pivoted to community-based after 18 months of losses. The lesson? Start community-based and build employer partnerships first.",
  },
};

const DEFAULT_SCENARIOS = [
  {
    id: "careful-planner",
    title: "The Careful Planner",
    icon: Target,
    outcome: "success",
    savings: "$80,000",
    timeline: "2 years saving",
    summary: "Maria saved diligently before launching with 3 clients and 2 part-time DSPs.",
    details: [
      "Saved $80K over 2 years while working full-time",
      "Started small: 3 clients, 2 part-time DSPs",
      "Reserve covered 90-day payment gap comfortably",
      "Profitable after 8 months",
      "Now has 12 clients and 8 staff",
    ],
    lesson: "Patient preparation pays off. Starting small with adequate reserves reduces stress and risk.",
  },
  {
    id: "under-funded",
    title: "The Under-Funded Launch",
    icon: AlertTriangle,
    outcome: "warning",
    savings: "$20,000",
    timeline: "6 months saving",
    summary: "James launched quickly with minimal savings, hoping to grow fast.",
    details: [
      "Only $20K saved, eager to start",
      "Signed 5 clients immediately",
      "Ran out of money at month 3",
      "Had to borrow $30K from family",
      "Almost closed, but survived",
    ],
    lesson: "Insufficient reserves create crisis. James says he should have saved at least $50K more.",
  },
  {
    id: "over-extended",
    title: "The Over-Extended Borrower",
    icon: Banknote,
    outcome: "danger",
    savings: "$100,000 loan",
    timeline: "Immediate launch",
    summary: "Sarah took a large loan to launch big, but overhead overwhelmed revenue.",
    details: [
      "Took $100K loan to launch with 10 clients",
      "High overhead: office, vehicles, 12 staff",
      "Loan payments stressed cash flow",
      "Revenue couldn't cover expenses + debt",
      "Had to downsize to 5 clients",
    ],
    lesson: "Debt adds pressure. Start lean and grow organically rather than borrowing to scale quickly.",
  },
];

const ENHANCED_PITFALLS = [
  {
    id: "cash-flow-gap",
    title: "Underestimating Cash Flow Gap",
    severity: "critical",
    description: "60-90 day payment cycles mean 2-3 months without revenue",
    impact: "Most common cause of agency failure in Year 1",
    example: "You provide $15,000 in services in January. You submit claims in February. Payment arrives in April. Meanwhile, you've paid $45,000 in wages and overhead.",
    solution: "Save 4-6 months of operating expenses before launching. Use our Reserve Calculator.",
  },
  {
    id: "unit-rate-math",
    title: "Not Understanding Unit Rate Math",
    severity: "critical",
    description: "Billing at rates that don't cover your actual costs",
    impact: "Agencies that don't know their true costs can't price services correctly",
    example: "$25/hr Medicaid rate - $15/hr DSP wage = $10 margin? Wrong. After taxes ($2.25), insurance ($1.50), admin ($3), overhead ($2), your margin is only $1.25/hr.",
    solution: "Calculate your true cost per billable hour including ALL expenses. Use our Margin Calculator.",
  },
  {
    id: "credit-dependency",
    title: "Credit Card Dependency",
    severity: "high",
    description: "Using high-interest credit to bridge cash flow gaps",
    impact: "20-25% interest rates can spiral into unmanageable debt",
    example: "Putting $10,000 on credit cards each month for 3 months = $30,000 debt. At 24% APR, you'll pay $7,200/year in interest alone.",
    solution: "If you need credit, explore SBA loans (7-10%) or lines of credit (10-15%) instead.",
  },
  {
    id: "payroll-taxes",
    title: "Payroll Tax Surprises",
    severity: "high",
    description: "Forgetting employer taxes add 15-20% to labor costs",
    impact: "Unexpected tax bills can deplete reserves quickly",
    example: "A $15/hr employee costs $17.30/hr after Social Security (6.2%), Medicare (1.45%), SUTA (2.7%), and FUTA (0.6%).",
    solution: "Always multiply wages by 1.15-1.20 when calculating labor costs.",
  },
  {
    id: "insurance-timing",
    title: "Insurance Payment Timing",
    severity: "medium",
    description: "Many policies require quarterly or annual payments upfront",
    impact: "Large lump-sum payments can strain cash flow",
    example: "Your $12,000 annual liability policy might be due as $12,000 upfront or $3,500 quarterly—not $1,000/month.",
    solution: "Ask insurers about payment plans. Budget for worst-case (annual payment) scenarios.",
  },
];

const FINANCIAL_TOOLS = [
  {
    id: "reserve-calculator",
    title: "Reserve Calculator",
    description: "Calculate how much capital you need before launching",
    icon: Calculator,
  },
  {
    id: "margin-calculator",
    title: "Service Margin Calculator",
    description: "Calculate your true profit margin per billable hour",
    icon: TrendingUp,
  },
  {
    id: "break-even",
    title: "Break-Even Analysis",
    description: "Find how many clients you need to cover expenses",
    icon: Target,
  },
];

export function FinancialStewardshipStarting() {
  const { selectedProvider, getProviderInfo } = useProviderSelection();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isScenariosTTSSpeaking, setIsScenariosTTSSpeaking] = useState(false);
  const [isPitfallsTTSSpeaking, setIsPitfallsTTSSpeaking] = useState(false);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [isScenariosOpen, setIsScenariosOpen] = useState(false);
  const [isPitfallsOpen, setIsPitfallsOpen] = useState(false);
  const [isToolsOpen, setIsToolsOpen] = useState(false);
  const [isChecklistOpen, setIsChecklistOpen] = useState(true);
  const [completedItems, setCompletedItems] = useState<string[]>([]);
  const [selectedScenario, setSelectedScenario] = useState<string | null>(null);
  const [selectedPitfall, setSelectedPitfall] = useState<string | null>(null);
  const [marginCalculator, setMarginCalculator] = useState({
    unitRate: 25,
    dspWage: 15,
    employerTaxRate: 15,
    insuranceCost: 1.5,
    adminCost: 3,
    overheadCost: 2,
  });
  const [estimates, setEstimates] = useState<ReserveEstimate>({
    monthlyPayroll: 15000,
    monthlyOverhead: 5000,
    startupCosts: 10000,
  });

  // Get provider-specific scenarios
  const providerInfo = selectedProvider ? getProviderInfo(selectedProvider) : null;
  const currentScenarios = selectedProvider && PROVIDER_SCENARIOS[selectedProvider] 
    ? PROVIDER_SCENARIOS[selectedProvider].scenarios 
    : DEFAULT_SCENARIOS;
  const currentScenariosTTS = selectedProvider && PROVIDER_SCENARIOS[selectedProvider]
    ? PROVIDER_SCENARIOS[selectedProvider].ttsScript
    : "Let me walk you through three real-world financial scenarios that new Ohio agency owners commonly face. Scenario one: The Careful Planner saved diligently before launching with adequate reserves. Scenario two: The Under-Funded Launch started with minimal savings and faced cash flow crisis. Scenario three: The Over-Extended Borrower took on too much debt too quickly. The lesson? Start lean, save more than you think you need, and understand that the 60 to 90 day payment cycle is the biggest financial challenge.";

  // Get provider-specific pitfalls and checklist
  const currentPitfalls = selectedProvider && PROVIDER_PITFALLS[selectedProvider]
    ? PROVIDER_PITFALLS[selectedProvider].pitfalls
    : ENHANCED_PITFALLS;
  const currentPitfallsTTS = selectedProvider && PROVIDER_PITFALLS[selectedProvider]
    ? PROVIDER_PITFALLS[selectedProvider].ttsScript
    : PITFALLS_TTS;
  const currentChecklist = selectedProvider && PROVIDER_CHECKLISTS[selectedProvider]
    ? PROVIDER_CHECKLISTS[selectedProvider]
    : PLANNING_CHECKLIST;

  // Load checklist state from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (saved) {
      try {
        setCompletedItems(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse checklist state", e);
      }
    }
  }, []);

  // Save checklist state to localStorage
  useEffect(() => {
    localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(completedItems));
  }, [completedItems]);

  const toggleChecklistItem = (item: string) => {
    setCompletedItems(prev => 
      prev.includes(item) 
        ? prev.filter(i => i !== item)
        : [...prev, item]
    );
  };

  const monthsToReserve = 4;
  const totalReserve = 
    (estimates.monthlyPayroll + estimates.monthlyOverhead) * monthsToReserve + 
    estimates.startupCosts;
  
  const checklistProgress = Math.round((completedItems.length / currentChecklist.length) * 100);

  // Margin calculator logic
  const employerTaxAmount = marginCalculator.dspWage * (marginCalculator.employerTaxRate / 100);
  const totalCostPerHour = marginCalculator.dspWage + employerTaxAmount + marginCalculator.insuranceCost + marginCalculator.adminCost + marginCalculator.overheadCost;
  const profitMargin = marginCalculator.unitRate - totalCostPerHour;
  const marginPercentage = ((profitMargin / marginCalculator.unitRate) * 100).toFixed(1);

  const handleSpeak = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    } else {
      stopSpeaking();
      setIsScenariosTTSSpeaking(false);
      setIsPitfallsTTSSpeaking(false);
      speakText(TTS_SCRIPT);
      setIsSpeaking(true);
      setTimeout(() => setIsSpeaking(false), 40000);
    }
  };

  const handleScenariosTTS = () => {
    if (isScenariosTTSSpeaking) {
      stopSpeaking();
      setIsScenariosTTSSpeaking(false);
    } else {
      stopSpeaking();
      setIsSpeaking(false);
      setIsPitfallsTTSSpeaking(false);
      speakText(currentScenariosTTS);
      setIsScenariosTTSSpeaking(true);
      setTimeout(() => setIsScenariosTTSSpeaking(false), 90000);
    }
  };

  const handlePitfallsTTS = () => {
    if (isPitfallsTTSSpeaking) {
      stopSpeaking();
      setIsPitfallsTTSSpeaking(false);
    } else {
      stopSpeaking();
      setIsSpeaking(false);
      setIsScenariosTTSSpeaking(false);
      speakText(currentPitfallsTTS);
      setIsPitfallsTTSSpeaking(true);
      setTimeout(() => setIsPitfallsTTSSpeaking(false), 120000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Audio */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <PiggyBank className="w-5 h-5 text-primary" />
            Financial Planning for Launch
          </h3>
          <p className="text-sm text-foreground">
            Plan your capital needs before starting your agency
          </p>
        </div>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="sm" onClick={handleSpeak}>
              {isSpeaking ? (
                <>
                  <VolumeX className="w-4 h-4 mr-2" />
                  Stop
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 mr-2" />
                  Listen
                </>
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>Audio guidance on financial planning</TooltipContent>
        </Tooltip>
      </div>

      {/* Key Concept: Payment Cycle */}
      <Card className="border-amber-500/30 bg-amber-500/5">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2 text-amber-600">
            <Clock className="w-4 h-4" />
            Understanding the Payment Cycle
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-sm">
              Ohio Medicaid and MCOs typically pay on <strong>60-90 day cycles</strong>. 
              This means you'll provide services for 2-3 months before receiving your first payment.
            </p>
            
            {/* Visual Timeline */}
            <div className="relative">
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                <span>Launch Day</span>
                <span>30 Days</span>
                <span>60 Days</span>
                <span>90 Days</span>
              </div>
              <div className="h-8 bg-muted rounded-lg overflow-hidden flex">
                <div className="w-1/3 bg-destructive/60 flex items-center justify-center text-xs text-destructive-foreground font-medium">
                  No Revenue
                </div>
                <div className="w-1/3 bg-amber-500/60 flex items-center justify-center text-xs font-medium">
                  Still Waiting
                </div>
                <div className="w-1/3 bg-primary/60 flex items-center justify-center text-xs text-primary-foreground font-medium">
                  First Payment
                </div>
              </div>
            </div>
            
            <p className="text-xs text-muted-foreground">
              <Info className="w-3 h-3 inline mr-1" />
              During this period, you must cover payroll, rent, insurance, and all other expenses from reserves.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Real-World Scenarios Section */}
      <Collapsible open={isScenariosOpen} onOpenChange={setIsScenariosOpen}>
        <Card>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
              <CardTitle className="text-base flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary" />
                  Real-World Financial Scenarios
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleScenariosTTS();
                    }}
                    className="h-7 px-2"
                  >
                    {isScenariosTTSSpeaking ? (
                      <VolumeX className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </Button>
                  <ChevronDown className={cn(
                    "w-4 h-4 transition-transform",
                    isScenariosOpen && "rotate-180"
                  )} />
                </div>
              </CardTitle>
              <CardDescription>
                {providerInfo ? (
                  <span className="flex items-center gap-2">
                    <Badge variant="outline" className={cn("text-xs", providerInfo.color, providerInfo.bgColor, providerInfo.borderColor)}>
                      <providerInfo.icon className="w-3 h-3 mr-1" />
                      {providerInfo.shortLabel}
                    </Badge>
                    <span>Financial scenarios specific to {providerInfo.shortLabel} providers</span>
                  </span>
                ) : (
                  "Learn from others' financial journeys starting Ohio agencies"
                )}
              </CardDescription>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="space-y-4">
              {providerInfo && (
                <div className="p-3 rounded-lg border-2 border-blue-300" style={{ backgroundColor: '#bfdbfe' }}>
                  <p className="text-sm text-slate-900 flex items-center gap-2">
                    <providerInfo.icon className="w-4 h-4" />
                    <span>
                      These scenarios are tailored for <strong>{providerInfo.shortLabel}</strong> providers. 
                      Select a different provider type above to see relevant examples.
                    </span>
                  </p>
                </div>
              )}
              <div className="grid gap-3">
                {currentScenarios.map((scenario) => {
                  const IconComponent = scenario.icon;
                  const isSelected = selectedScenario === scenario.id;
                  return (
                    <motion.div
                      key={scenario.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <div
                        onClick={() => setSelectedScenario(isSelected ? null : scenario.id)}
                        className={cn(
                          "p-4 rounded-lg border cursor-pointer transition-all",
                          scenario.outcome === "success" && "border-primary/30 hover:border-primary/50",
                          scenario.outcome === "warning" && "border-amber-500/30 hover:border-amber-500/50",
                          scenario.outcome === "danger" && "border-destructive/30 hover:border-destructive/50",
                          isSelected && "ring-2 ring-primary/20"
                        )}
                      >
                        <div className="flex items-start gap-3">
                          <div className={cn(
                            "w-10 h-10 rounded-lg flex items-center justify-center shrink-0",
                            scenario.outcome === "success" && "bg-primary/10",
                            scenario.outcome === "warning" && "bg-amber-500/10",
                            scenario.outcome === "danger" && "bg-destructive/10"
                          )}>
                            <IconComponent className={cn(
                              "w-5 h-5",
                              scenario.outcome === "success" && "text-primary",
                              scenario.outcome === "warning" && "text-amber-500",
                              scenario.outcome === "danger" && "text-destructive"
                            )} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-medium text-sm">{scenario.title}</h4>
                              <Badge variant={
                                scenario.outcome === "success" ? "default" :
                                scenario.outcome === "warning" ? "secondary" : "destructive"
                              } className="text-xs">
                                {scenario.savings}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">{scenario.summary}</p>
                          </div>
                          <ChevronDown className={cn(
                            "w-4 h-4 text-muted-foreground transition-transform shrink-0",
                            isSelected && "rotate-180"
                          )} />
                        </div>
                        
                        <AnimatePresence>
                          {isSelected && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <div className="mt-4 pt-4 border-t space-y-3">
                                <div>
                                  <p className="text-xs font-medium text-muted-foreground mb-2">Timeline</p>
                                  <Badge variant="outline">{scenario.timeline}</Badge>
                                </div>
                                <div>
                                  <p className="text-xs font-medium text-muted-foreground mb-2">What Happened</p>
                                  <ul className="space-y-1">
                                    {scenario.details.map((detail, idx) => (
                                      <li key={idx} className="text-xs flex items-start gap-2">
                                        {scenario.outcome === "success" ? (
                                          <CheckCircle className="w-3 h-3 text-primary shrink-0 mt-0.5" />
                                        ) : scenario.outcome === "warning" ? (
                                          <AlertTriangle className="w-3 h-3 text-amber-500 shrink-0 mt-0.5" />
                                        ) : (
                                          <XCircle className="w-3 h-3 text-destructive shrink-0 mt-0.5" />
                                        )}
                                        <span>{detail}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                                <div className={cn(
                                  "p-3 rounded-lg text-xs",
                                  scenario.outcome === "success" && "bg-primary/5 border border-primary/20",
                                  scenario.outcome === "warning" && "bg-amber-500/5 border border-amber-500/20",
                                  scenario.outcome === "danger" && "bg-destructive/5 border border-destructive/20"
                                )}>
                                  <p className="font-medium flex items-center gap-1">
                                    <Lightbulb className="w-3 h-3" />
                                    Key Lesson
                                  </p>
                                  <p className="mt-1 text-muted-foreground">{scenario.lesson}</p>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      {/* Enhanced Financial Pitfalls */}
      <Collapsible open={isPitfallsOpen} onOpenChange={setIsPitfallsOpen}>
        <Card>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
              <CardTitle className="text-base flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-destructive" />
                  Common Financial Pitfalls
                  {providerInfo && (
                    <Badge variant="outline" className={cn("text-xs", providerInfo.color, providerInfo.bgColor)}>
                      {providerInfo.shortLabel}
                    </Badge>
                  )}
                  <Badge variant="destructive" className="text-xs">
                    {currentPitfalls.filter(p => p.severity === "critical").length} Critical
                  </Badge>
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePitfallsTTS();
                    }}
                    className="h-7 px-2"
                  >
                    {isPitfallsTTSSpeaking ? (
                      <VolumeX className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </Button>
                  <ChevronDown className={cn(
                    "w-4 h-4 transition-transform",
                    isPitfallsOpen && "rotate-180"
                  )} />
                </div>
              </CardTitle>
              <CardDescription>
                Avoid these mistakes that sink new agencies
              </CardDescription>
              <CardDescription>
                {providerInfo 
                  ? `Financial pitfalls specific to ${providerInfo.shortLabel} providers`
                  : "Avoid these mistakes that sink new agencies"
                }
              </CardDescription>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="space-y-3">
              {providerInfo && (
                <div className="p-3 rounded-lg border-2 border-blue-300" style={{ backgroundColor: '#bfdbfe' }}>
                  <p className="text-sm text-slate-900 flex items-center gap-2">
                    <providerInfo.icon className="w-4 h-4" />
                    <span>
                      These pitfalls are tailored for <strong>{providerInfo.shortLabel}</strong> providers.
                    </span>
                  </p>
                </div>
              )}
              {currentPitfalls.map((pitfall) => {
                const isSelected = selectedPitfall === pitfall.id;
                return (
                  <motion.div
                    key={pitfall.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                  >
                    <div
                      onClick={() => setSelectedPitfall(isSelected ? null : pitfall.id)}
                      className={cn(
                        "p-4 rounded-lg border cursor-pointer transition-all",
                        pitfall.severity === "critical" && "border-destructive/30 bg-destructive/5 hover:border-destructive/50",
                        pitfall.severity === "high" && "border-amber-500/30 bg-amber-500/5 hover:border-amber-500/50",
                        pitfall.severity === "medium" && "border-yellow-500/30 bg-yellow-500/5 hover:border-yellow-500/50",
                        isSelected && "ring-2 ring-primary/20"
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <Badge 
                          variant={pitfall.severity === "critical" ? "destructive" : "secondary"}
                          className="text-xs shrink-0"
                        >
                          {pitfall.severity}
                        </Badge>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm">{pitfall.title}</p>
                          <p className="text-xs text-muted-foreground mt-1">{pitfall.description}</p>
                        </div>
                        <ChevronDown className={cn(
                          "w-4 h-4 text-muted-foreground transition-transform shrink-0",
                          isSelected && "rotate-180"
                        )} />
                      </div>
                      
                      <AnimatePresence>
                        {isSelected && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <div className="mt-4 pt-4 border-t space-y-3">
                              <div>
                                <p className="text-xs font-medium text-destructive mb-1">Impact</p>
                                <p className="text-xs text-muted-foreground">{pitfall.impact}</p>
                              </div>
                              <div className="p-3 bg-primary/5 rounded-lg border border-primary/20">
                                <p className="text-xs font-medium text-primary mb-1 flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3" />
                                  How to Avoid
                                </p>
                                <p className="text-xs text-muted-foreground">{pitfall.avoidance}</p>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                );
              })}
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      {/* Financial Tools Section */}
      <Collapsible open={isToolsOpen} onOpenChange={setIsToolsOpen}>
        <Card>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
              <CardTitle className="text-base flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-primary" />
                  Financial Planning Tools
                </span>
                <ChevronDown className={cn(
                  "w-4 h-4 transition-transform",
                  isToolsOpen && "rotate-180"
                )} />
              </CardTitle>
              <CardDescription>
                Interactive calculators to plan your finances
              </CardDescription>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent>
              <Tabs defaultValue="reserve" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-4">
                  <TabsTrigger value="reserve">Reserve Calculator</TabsTrigger>
                  <TabsTrigger value="margin">Margin Calculator</TabsTrigger>
                </TabsList>
                
                <TabsContent value="reserve" className="space-y-6">
                  {/* Monthly Payroll */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium">Monthly Payroll</label>
                      <span className="text-sm font-mono">${estimates.monthlyPayroll.toLocaleString()}</span>
                    </div>
                    <Slider
                      value={[estimates.monthlyPayroll]}
                      onValueChange={([value]) => setEstimates(prev => ({ ...prev, monthlyPayroll: value }))}
                      min={5000}
                      max={100000}
                      step={1000}
                      className="w-full"
                    />
                    <p className="text-xs text-muted-foreground">
                      Include employer taxes (~15% of wages)
                    </p>
                  </div>

                  {/* Monthly Overhead */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium">Monthly Overhead</label>
                      <span className="text-sm font-mono">${estimates.monthlyOverhead.toLocaleString()}</span>
                    </div>
                    <Slider
                      value={[estimates.monthlyOverhead]}
                      onValueChange={([value]) => setEstimates(prev => ({ ...prev, monthlyOverhead: value }))}
                      min={1000}
                      max={30000}
                      step={500}
                      className="w-full"
                    />
                    <p className="text-xs text-muted-foreground">
                      Rent, utilities, insurance, software, supplies
                    </p>
                  </div>

                  {/* One-time Startup Costs */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium">One-Time Startup Costs</label>
                      <span className="text-sm font-mono">${estimates.startupCosts.toLocaleString()}</span>
                    </div>
                    <Slider
                      value={[estimates.startupCosts]}
                      onValueChange={([value]) => setEstimates(prev => ({ ...prev, startupCosts: value }))}
                      min={2000}
                      max={50000}
                      step={1000}
                      className="w-full"
                    />
                    <p className="text-xs text-muted-foreground">
                      Licensing, equipment, training, legal fees
                    </p>
                  </div>

                  {/* Result */}
                  <div className="p-4 bg-primary/10 rounded-lg border border-primary/30">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">Recommended Reserve</span>
                      <Badge variant="secondary">{monthsToReserve} months</Badge>
                    </div>
                    <div className="text-3xl font-bold text-primary">
                      ${totalReserve.toLocaleString()}
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      This covers {monthsToReserve} months of operating expenses plus startup costs
                    </p>
                  </div>
                </TabsContent>

                <TabsContent value="margin" className="space-y-6">
                  {/* Unit Rate */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium">Medicaid Unit Rate ($/hr)</label>
                      <span className="text-sm font-mono">${marginCalculator.unitRate}</span>
                    </div>
                    <Slider
                      value={[marginCalculator.unitRate]}
                      onValueChange={([value]) => setMarginCalculator(prev => ({ ...prev, unitRate: value }))}
                      min={15}
                      max={50}
                      step={0.5}
                      className="w-full"
                    />
                  </div>

                  {/* DSP Wage */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium">DSP Hourly Wage</label>
                      <span className="text-sm font-mono">${marginCalculator.dspWage}</span>
                    </div>
                    <Slider
                      value={[marginCalculator.dspWage]}
                      onValueChange={([value]) => setMarginCalculator(prev => ({ ...prev, dspWage: value }))}
                      min={10}
                      max={25}
                      step={0.5}
                      className="w-full"
                    />
                  </div>

                  {/* Cost Breakdown */}
                  <div className="space-y-2 p-3 bg-muted/50 rounded-lg">
                    <p className="text-xs font-medium mb-2">Cost Breakdown Per Billable Hour</p>
                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span>DSP Wage</span>
                        <span className="font-mono">${marginCalculator.dspWage.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>+ Employer Taxes ({marginCalculator.employerTaxRate}%)</span>
                        <span className="font-mono">${employerTaxAmount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>+ Insurance</span>
                        <span className="font-mono">${marginCalculator.insuranceCost.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>+ Admin/Scheduling</span>
                        <span className="font-mono">${marginCalculator.adminCost.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>+ Overhead</span>
                        <span className="font-mono">${marginCalculator.overheadCost.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-medium pt-2 border-t">
                        <span>Total Cost</span>
                        <span className="font-mono">${totalCostPerHour.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Margin Result */}
                  <div className={cn(
                    "p-4 rounded-lg border",
                    profitMargin > 3 ? "bg-primary/10 border-primary/30" :
                    profitMargin > 0 ? "bg-amber-500/10 border-amber-500/30" :
                    "bg-destructive/10 border-destructive/30"
                  )}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">Your Profit Margin</span>
                      <Badge variant={profitMargin > 3 ? "default" : profitMargin > 0 ? "secondary" : "destructive"}>
                        {marginPercentage}%
                      </Badge>
                    </div>
                    <div className={cn(
                      "text-3xl font-bold",
                      profitMargin > 3 ? "text-primary" :
                      profitMargin > 0 ? "text-amber-500" :
                      "text-destructive"
                    )}>
                      ${profitMargin.toFixed(2)}/hr
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      {profitMargin > 3 ? "Healthy margin - sustainable for growth" :
                       profitMargin > 0 ? "Thin margin - limited room for unexpected costs" :
                       "Negative margin - you'll lose money on every hour billed"}
                    </p>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      {/* Planning Checklist - Interactive & Collapsible */}
      <Collapsible open={isChecklistOpen} onOpenChange={setIsChecklistOpen}>
        <Card>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors pb-3">
              <CardTitle className="text-base flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  Pre-Launch Financial Checklist
                  {checklistProgress === 100 && (
                    <Badge className="bg-primary/10 text-primary border-primary/30">
                      Complete!
                    </Badge>
                  )}
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-normal text-muted-foreground">
                    {completedItems.length}/{currentChecklist.length}
                  </span>
                  <ChevronDown className={cn(
                    "w-4 h-4 transition-transform",
                    isChecklistOpen && "rotate-180"
                  )} />
                </div>
              </CardTitle>
              <CardDescription>
                Track your financial preparation progress
              </CardDescription>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="space-y-4">
              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Progress</span>
                  <span>{checklistProgress}%</span>
                </div>
                <Progress value={checklistProgress} className="h-2" />
              </div>

              {/* Checklist Items */}
              {providerInfo && (
                <div className="p-3 rounded-lg border-2 border-blue-300 mb-4" style={{ backgroundColor: '#bfdbfe' }}>
                  <p className="text-sm text-slate-900 flex items-center gap-2">
                    <providerInfo.icon className="w-4 h-4" />
                    <span>
                      Checklist tailored for <strong>{providerInfo.shortLabel}</strong> providers.
                    </span>
                  </p>
                </div>
              )}
              <ul className="space-y-2">
                {currentChecklist.map((item, index) => {
                  const isCompleted = completedItems.includes(item);
                  return (
                    <motion.li
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      onClick={() => toggleChecklistItem(item)}
                      className={cn(
                        "flex items-start gap-3 text-sm p-3 rounded-lg border cursor-pointer transition-all",
                        isCompleted 
                          ? "bg-primary/5 border-primary/30" 
                          : "hover:bg-muted/50 border-border"
                      )}
                    >
                      <div className="mt-0.5">
                        {isCompleted ? (
                          <CheckSquare className="w-4 h-4 text-primary" />
                        ) : (
                          <Square className="w-4 h-4 text-muted-foreground" />
                        )}
                      </div>
                      <span className={cn(
                        "flex-1",
                        isCompleted && "line-through text-muted-foreground"
                      )}>
                        {item}
                      </span>
                    </motion.li>
                  );
                })}
              </ul>

              {/* Clear Progress Button */}
              {completedItems.length > 0 && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setCompletedItems([])}
                  className="text-muted-foreground"
                >
                  Reset Checklist
                </Button>
              )}
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>
    </div>
  );
}
