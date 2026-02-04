import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Progress } from "@/components/ui/progress";
import { 
  Clock, 
  DollarSign, 
  Users,
  FileWarning,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  Info,
  Volume2,
  VolumeX,
  Calendar,
  Target,
  Lightbulb,
  XCircle,
  BookOpen,
  BarChart3,
  GraduationCap
} from "lucide-react";
import { speakText, stopSpeaking } from "@/lib/speechUtils";
import { ReportGenerators } from "./ReportGenerators";

interface ReportEducation {
  id: string;
  name: string;
  icon: React.ReactNode;
  frequency: "daily" | "weekly" | "monthly" | "quarterly" | "annually";
  frequencyLabel: string;
  description: string;
  ttsGuidance: string;
  whyItMatters: string;
  howToUse: string[];
  scenarios: { title: string; description: string; outcome: string }[];
  examples: { metric: string; good: string; warning: string; critical: string }[];
  pitfalls: { mistake: string; consequence: string; solution: string }[];
  keyMetrics: { label: string; description: string }[];
}

const REPORT_EDUCATION: ReportEducation[] = [
  {
    id: "ar-aging",
    name: "Accounts Receivable Aging",
    icon: <Clock className="h-5 w-5" />,
    frequency: "weekly",
    frequencyLabel: "Review Weekly",
    description: "Tracks outstanding claims and payments by age (30/60/90+ days) to identify collection issues before they become critical.",
    ttsGuidance: `The Accounts Receivable Aging Report is your early warning system for cash flow problems. 
      It shows you exactly how much money is owed to your agency and how long each claim has been outstanding.
      For HCBS agencies, this is critical because Medicaid and MCO payments can take 30 to 90 days.
      Review this report weekly. Focus on claims over 60 days old, as these have the highest risk of becoming uncollectible.
      A healthy agency keeps at least 80% of receivables under 30 days old.
      If you see claims aging past 90 days, act immediately. Contact the payer, verify the claim was received, and check for missing documentation.
      Remember: Every day a claim ages, your chance of collecting it decreases.`,
    whyItMatters: "Medicaid reimbursements average 30-90 days. Without tracking, you may not realize you have $50,000 in unpaid claims until it's too late to recover them.",
    howToUse: [
      "Sort by oldest claims first to prioritize follow-up",
      "Flag claims approaching 90 days for immediate action",
      "Calculate your Days Sales Outstanding (DSO) - target under 45 days",
      "Cross-reference with denial reports to find patterns"
    ],
    scenarios: [
      {
        title: "The Silent Cash Crunch",
        description: "An agency owner notices payroll is tight but assumes it's temporary. Six months later, they discover $80,000 in claims aged over 90 days that MCOs won't pay.",
        outcome: "Regular AR aging review would have caught this at 30 days when recovery was still possible."
      },
      {
        title: "The Proactive Provider",
        description: "A provider reviews AR weekly and notices CareSource claims are aging faster than Molina. They investigate and find a billing code error affecting all CareSource submissions.",
        outcome: "Fixed the error and recovered 95% of outstanding claims within 2 weeks."
      }
    ],
    examples: [
      { metric: "% Under 30 Days", good: ">80%", warning: "60-80%", critical: "<60%" },
      { metric: "% Over 90 Days", good: "<5%", warning: "5-15%", critical: ">15%" },
      { metric: "Days Sales Outstanding", good: "<45 days", warning: "45-60 days", critical: ">60 days" }
    ],
    pitfalls: [
      {
        mistake: "Only checking AR monthly",
        consequence: "Claims age from 30 to 60+ days before you notice, reducing recovery chances",
        solution: "Set a weekly calendar reminder to review AR aging every Monday"
      },
      {
        mistake: "Focusing only on total AR balance",
        consequence: "Missing that most of your AR is concentrated in high-risk 90+ day bucket",
        solution: "Always analyze the age distribution, not just the total"
      }
    ],
    keyMetrics: [
      { label: "Current (0-30 days)", description: "Healthy receivables, recently billed" },
      { label: "31-60 days", description: "Monitor closely, follow up on any issues" },
      { label: "61-90 days", description: "Action required, contact payers immediately" },
      { label: "90+ days", description: "Critical - high risk of write-off" }
    ]
  },
  {
    id: "budget-actual",
    name: "Budget vs Actual",
    icon: <Target className="h-5 w-5" />,
    frequency: "monthly",
    frequencyLabel: "Review Monthly",
    description: "Compares planned spending to actual expenses, revealing variances before they become problems.",
    ttsGuidance: `The Budget vs Actual Report is your financial GPS. It tells you if you're on track or drifting off course.
      Every month, compare what you planned to spend versus what you actually spent.
      For HCBS agencies, the biggest budget busters are usually overtime, training costs, and vehicle expenses.
      A 5% variance is normal. A 10% variance needs investigation. Over 15% requires immediate action.
      Don't just look at overspending. Under-spending on training or compliance could hurt you later.
      Create your budget based on last year's actuals plus expected growth.
      Review this monthly, but do a deep dive quarterly to adjust your forecast.
      The agencies that survive long-term are the ones that catch budget problems early.`,
    whyItMatters: "Without comparing budget to actual, you're flying blind. Many agencies don't realize they're overspending until they can't make payroll.",
    howToUse: [
      "Set realistic budgets based on historical data, not wishful thinking",
      "Calculate variance percentage for each category",
      "Investigate any variance over 10%",
      "Adjust future budgets based on trends"
    ],
    scenarios: [
      {
        title: "The Overtime Avalanche",
        description: "An agency budgeted $15,000/month for payroll but actual spending hit $22,000 due to untracked overtime.",
        outcome: "Monthly budget review would have caught this at month 1, saving $21,000 over 3 months."
      },
      {
        title: "The Smart Adjuster",
        description: "A provider notices fuel costs are 30% over budget due to gas price increases. They adjust routes and switch to fuel-efficient vehicles.",
        outcome: "Proactive adjustment saved $8,000 annually and improved on-time service."
      }
    ],
    examples: [
      { metric: "Overall Variance", good: "<5%", warning: "5-10%", critical: ">10%" },
      { metric: "Payroll Variance", good: "<3%", warning: "3-8%", critical: ">8%" },
      { metric: "Operating Expenses", good: "<10%", warning: "10-20%", critical: ">20%" }
    ],
    pitfalls: [
      {
        mistake: "Creating unrealistic budgets",
        consequence: "You'll always show negative variance, making the report useless",
        solution: "Base budgets on actual historical data plus 5-10% buffer"
      },
      {
        mistake: "Not adjusting budgets mid-year",
        consequence: "Comparing to outdated targets that no longer reflect reality",
        solution: "Do quarterly budget revisions based on actual performance"
      }
    ],
    keyMetrics: [
      { label: "Favorable Variance", description: "Actual spending is less than budgeted" },
      { label: "Unfavorable Variance", description: "Actual spending exceeds budget" },
      { label: "YTD Variance", description: "Cumulative difference for the year" }
    ]
  },
  {
    id: "revenue-payer",
    name: "Service Revenue by Payer",
    icon: <DollarSign className="h-5 w-5" />,
    frequency: "monthly",
    frequencyLabel: "Review Monthly",
    description: "Breaks down income by MCO/payer source to identify most profitable contracts and negotiation opportunities.",
    ttsGuidance: `The Service Revenue by Payer Report shows you where your money comes from and which payers are worth your effort.
      In Ohio, you're likely working with CareSource, Molina, United Healthcare, Buckeye, Aetna, and AmeriHealth.
      Each MCO has different rates, payment speeds, and denial patterns.
      This report helps you answer critical questions: Which MCO pays the best? Which one denies the most claims?
      If 80% of your revenue comes from one MCO, you have concentration risk. Diversify.
      If one MCO pays 20% less than others for the same service, it's time to renegotiate or reduce your exposure.
      Review monthly to spot trends. Use this data when contract renewal comes up.
      Knowledge is power in MCO negotiations.`,
    whyItMatters: "Not all payers are equal. Some MCOs pay faster, deny less, and offer better rates. This report helps you focus on the relationships that matter most.",
    howToUse: [
      "Calculate revenue share by payer to identify concentration risk",
      "Compare effective rates (after denials) across payers",
      "Track payment timing differences between MCOs",
      "Use data to support rate negotiations"
    ],
    scenarios: [
      {
        title: "The Rate Negotiation Win",
        description: "An agency discovered their CareSource rate was 15% below market average using payer comparison data.",
        outcome: "Armed with data, they negotiated a 12% rate increase at contract renewal."
      },
      {
        title: "The Concentration Risk",
        description: "A provider had 85% of revenue from one MCO. When that MCO implemented new prior auth requirements, claims dropped 40%.",
        outcome: "Diversifying payer mix earlier would have prevented the revenue crisis."
      }
    ],
    examples: [
      { metric: "Payer Concentration", good: "No payer >50%", warning: "One payer 50-70%", critical: "One payer >70%" },
      { metric: "Rate Variance", good: "<10% between payers", warning: "10-20% variance", critical: ">20% variance" },
      { metric: "Payment Speed", good: "<30 days avg", warning: "30-45 days avg", critical: ">45 days avg" }
    ],
    pitfalls: [
      {
        mistake: "Only looking at gross revenue",
        consequence: "Missing that high-revenue payers may also have high denial rates",
        solution: "Always calculate NET revenue after denials and adjustments"
      },
      {
        mistake: "Ignoring smaller payers",
        consequence: "Missing growth opportunities with payers who have better rates",
        solution: "Analyze revenue per client hour, not just total revenue"
      }
    ],
    keyMetrics: [
      { label: "Revenue Share %", description: "Percentage of total revenue from each payer" },
      { label: "Effective Rate", description: "Actual rate received after denials" },
      { label: "Growth Rate", description: "Revenue change vs. prior period" }
    ]
  },
  {
    id: "payroll-analysis",
    name: "Payroll Cost Analysis",
    icon: <Users className="h-5 w-5" />,
    frequency: "monthly",
    frequencyLabel: "Review Monthly",
    description: "Analyzes labor costs as percentage of revenue, including wages, benefits, taxes, and overtime.",
    ttsGuidance: `Payroll is your biggest expense. For most HCBS agencies, it's 60 to 70 percent of total costs.
      The Payroll Cost Analysis Report breaks down exactly where your labor dollars go.
      Track base wages, overtime, benefits, and payroll taxes separately.
      Your target: Keep total payroll under 65% of revenue. Over 70% is a red flag.
      Overtime is the silent killer. A 10% overtime rate can destroy your margins.
      Watch your payroll-to-revenue ratio monthly. If it's creeping up, you're either overstaffed or underpriced.
      Break it down by role: DSPs, supervisors, admin. Make sure each category is in line with industry benchmarks.
      Remember: You can't cut your way to success. Balance cost control with competitive wages to reduce turnover.`,
    whyItMatters: "DSP wages are 60-70% of agency expenses. A 5% payroll overrun on a $500,000 annual payroll costs you $25,000 in profit.",
    howToUse: [
      "Calculate payroll as percentage of revenue - target 60-65%",
      "Track overtime separately - target under 5% of total hours",
      "Monitor benefits costs per employee",
      "Compare wages to regional benchmarks"
    ],
    scenarios: [
      {
        title: "The Overtime Trap",
        description: "An agency ran lean on staff to save money. Overtime hit 25% of hours, costing 1.5x regular rate.",
        outcome: "Hiring one more DSP would have saved $18,000 annually in overtime costs."
      },
      {
        title: "The Benefits Balance",
        description: "A provider offered premium health insurance to attract staff. Benefits cost 35% on top of wages.",
        outcome: "Switching to a high-deductible plan with HSA contributions maintained recruitment while cutting costs 15%."
      }
    ],
    examples: [
      { metric: "Payroll % of Revenue", good: "<65%", warning: "65-70%", critical: ">70%" },
      { metric: "Overtime % of Hours", good: "<5%", warning: "5-10%", critical: ">10%" },
      { metric: "Benefits % of Wages", good: "<25%", warning: "25-35%", critical: ">35%" }
    ],
    pitfalls: [
      {
        mistake: "Not tracking overtime separately",
        consequence: "Hidden labor costs eat into margins without visibility",
        solution: "Require overtime pre-approval and track weekly"
      },
      {
        mistake: "Cutting wages to improve margins",
        consequence: "Increased turnover costs 50-200% of annual salary per departure",
        solution: "Focus on efficiency and scheduling optimization instead"
      }
    ],
    keyMetrics: [
      { label: "Labor Cost Ratio", description: "Total payroll / Total revenue" },
      { label: "Cost Per FTE", description: "Total labor cost / Full-time equivalents" },
      { label: "Overtime Rate", description: "OT hours / Total hours worked" }
    ]
  },
  {
    id: "cost-per-hour",
    name: "Cost Per Billable Hour",
    icon: <TrendingUp className="h-5 w-5" />,
    frequency: "quarterly",
    frequencyLabel: "Review Quarterly",
    description: "Calculates your true cost to deliver one billable hour of service, including all overhead.",
    ttsGuidance: `Cost Per Billable Hour is the most important metric most agencies don't track.
      It tells you if you're actually making money on each hour of service you deliver.
      Here's how to calculate it: Add up ALL your costs: payroll, rent, insurance, supplies, everything.
      Divide that by your total billable hours. That's your cost per hour.
      Now compare it to your reimbursement rate. The difference is your margin.
      For example: If your cost is $22 per hour and Medicaid pays $25, your margin is only $3.
      A healthy margin is $5 to $8 per hour. Under $3 is dangerous.
      This metric reveals hidden inefficiencies. Non-billable time, no-shows, and admin overhead all increase your cost per hour.
      Review quarterly and after any major change in operations.
      If your cost per hour is rising, dig into the components to find the cause.`,
    whyItMatters: "If you don't know your true cost per hour, you can't price services correctly or know which services are profitable.",
    howToUse: [
      "Include ALL costs: direct labor, indirect labor, overhead, admin",
      "Use actual billable hours, not scheduled hours",
      "Compare to reimbursement rates by service type",
      "Track trends over time to catch cost creep"
    ],
    scenarios: [
      {
        title: "The No-Show Drain",
        description: "An agency's cost per hour jumped from $20 to $26. Investigation revealed a 20% no-show rate eating into productivity.",
        outcome: "Implementing reminder calls and overbooking reduced no-shows to 8%, saving $4/hour."
      },
      {
        title: "The Service Mix Shift",
        description: "Cost per hour increased despite flat expenses. The agency had shifted to more complex clients requiring 2:1 staffing.",
        outcome: "Renegotiated rates for intensive services and restored margins."
      }
    ],
    examples: [
      { metric: "Cost Per Billable Hour", good: "<$20", warning: "$20-25", critical: ">$25" },
      { metric: "Margin Per Hour", good: ">$6", warning: "$3-6", critical: "<$3" },
      { metric: "Billable Utilization", good: ">85%", warning: "75-85%", critical: "<75%" }
    ],
    pitfalls: [
      {
        mistake: "Only including direct labor costs",
        consequence: "Underestimating true cost by 30-40%, leading to underpricing",
        solution: "Include overhead allocation: rent, insurance, admin, supplies"
      },
      {
        mistake: "Using scheduled hours instead of billable hours",
        consequence: "Overestimating productivity and underestimating cost",
        solution: "Track actual delivered and billed hours only"
      }
    ],
    keyMetrics: [
      { label: "Direct Cost/Hour", description: "DSP wage + payroll taxes + benefits" },
      { label: "Fully Loaded Cost", description: "Direct cost + allocated overhead" },
      { label: "Margin/Hour", description: "Reimbursement rate - Fully loaded cost" }
    ]
  },
  {
    id: "denial-rate",
    name: "Denial Rate by Payer",
    icon: <FileWarning className="h-5 w-5" />,
    frequency: "weekly",
    frequencyLabel: "Review Weekly",
    description: "Tracks claim denial rates by MCO to identify billing issues and payer-specific problems.",
    ttsGuidance: `Denials are profit killers. The average HCBS agency loses 5 to 10 percent of revenue to denied claims.
      The Denial Rate by Payer Report shows you which MCOs are denying your claims and why.
      Track three things: total denial rate, denial reasons, and appeal success rate.
      A healthy denial rate is under 5%. Over 10% requires immediate attention.
      But total rate isn't enough. Break it down by payer. One MCO might deny 15% while others deny 3%.
      That tells you where to focus your billing team's attention.
      Common denial reasons: missing prior auth, timely filing, incorrect codes, and eligibility issues.
      Review weekly. Denials caught early can often be corrected and resubmitted.
      After 30 days, appeal success drops significantly. After 90 days, most denials become write-offs.
      Every 1% reduction in denial rate goes straight to your bottom line.`,
    whyItMatters: "A 10% denial rate on $500,000 in claims means $50,000 in lost revenue. Reducing denials by just 2% adds $10,000 to profit.",
    howToUse: [
      "Calculate denial rate by payer, not just overall",
      "Categorize denials by reason code",
      "Track appeal submission rate and success rate",
      "Identify patterns: specific services, staff, or clients with high denials"
    ],
    scenarios: [
      {
        title: "The Authorization Gap",
        description: "An agency had 18% denials with Buckeye. Analysis showed 80% were 'no prior authorization' for HPC services.",
        outcome: "Implementing auth tracking reduced Buckeye denials to 4% in 60 days."
      },
      {
        title: "The Timely Filing Failure",
        description: "A provider's denial rate spiked during a staff transition. Claims weren't submitted within the 90-day window.",
        outcome: "Weekly billing reviews and submission deadlines eliminated timely filing denials."
      }
    ],
    examples: [
      { metric: "Overall Denial Rate", good: "<5%", warning: "5-10%", critical: ">10%" },
      { metric: "Appeal Success Rate", good: ">70%", warning: "50-70%", critical: "<50%" },
      { metric: "Clean Claim Rate", good: ">95%", warning: "90-95%", critical: "<90%" }
    ],
    pitfalls: [
      {
        mistake: "Not appealing denied claims",
        consequence: "50-70% of denials can be overturned with proper documentation",
        solution: "Appeal all denials within 30 days with complete supporting docs"
      },
      {
        mistake: "Treating all denials the same",
        consequence: "Missing patterns that indicate systemic billing problems",
        solution: "Categorize by reason code and look for trends"
      }
    ],
    keyMetrics: [
      { label: "Denial Rate", description: "Denied claims / Total claims submitted" },
      { label: "Clean Claim Rate", description: "Claims paid on first submission" },
      { label: "Appeal Success", description: "Overturned appeals / Total appeals" }
    ]
  }
];

const FREQUENCY_CONFIG = {
  daily: { color: "bg-traffic-red text-white", label: "Daily" },
  weekly: { color: "bg-amber-500 text-white", label: "Weekly" },
  monthly: { color: "bg-blue-500 text-white", label: "Monthly" },
  quarterly: { color: "bg-purple-500 text-white", label: "Quarterly" },
  annually: { color: "bg-muted text-muted-foreground", label: "Annually" }
};

export function AdvancedFinancialReports({ period = "month" }: { period?: string }) {
  const [activeReport, setActiveReport] = useState<string>("ar-aging");
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [mainTab, setMainTab] = useState<string>("generate");

  const handleSpeak = (report: ReportEducation) => {
    if (speakingId === report.id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }

    if (speakingId) {
      stopSpeaking();
    }

    speakText(report.ttsGuidance);
    setSpeakingId(report.id);
  };

  const currentReport = REPORT_EDUCATION.find(r => r.id === activeReport);

  return (
    <div className="space-y-6">
      {/* Main Tabs: Generate vs Learn */}
      <Tabs value={mainTab} onValueChange={setMainTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="generate" className="gap-2">
            <BarChart3 className="h-4 w-4" />
            Generate Reports
          </TabsTrigger>
          <TabsTrigger value="learn" className="gap-2">
            <GraduationCap className="h-4 w-4" />
            Learn About Reports
          </TabsTrigger>
        </TabsList>

        <TabsContent value="generate">
          <ReportGenerators period={period} />
        </TabsContent>

        <TabsContent value="learn" className="space-y-6">
          {/* Report Review Schedule */}
          <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Calendar className="h-4 w-4 text-primary" />
            Financial Report Review Schedule
          </CardTitle>
          <CardDescription>
            When to review each report for optimal financial management
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
            {REPORT_EDUCATION.map((report) => (
              <button
                key={report.id}
                onClick={() => setActiveReport(report.id)}
                className={`p-3 rounded-lg border text-left transition-all ${
                  activeReport === report.id 
                    ? "border-primary bg-primary/5 ring-1 ring-primary" 
                    : "hover:bg-muted/50"
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-primary">{report.icon}</span>
                </div>
                <p className="text-xs font-medium truncate">{report.name}</p>
                <Badge className={`text-xs mt-1 ${FREQUENCY_CONFIG[report.frequency].color}`}>
                  {FREQUENCY_CONFIG[report.frequency].label}
                </Badge>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Report Detail */}
      {currentReport && (
        <motion.div
          key={currentReport.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10 text-primary">
                    {currentReport.icon}
                  </div>
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      {currentReport.name}
                      <Badge className={FREQUENCY_CONFIG[currentReport.frequency].color}>
                        {currentReport.frequencyLabel}
                      </Badge>
                    </CardTitle>
                    <CardDescription className="mt-1">
                      {currentReport.description}
                    </CardDescription>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleSpeak(currentReport)}
                  className="shrink-0"
                >
                  {speakingId === currentReport.id ? (
                    <>
                      <VolumeX className="h-4 w-4 mr-2" />
                      Stop
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4 mr-2" />
                      Listen
                    </>
                  )}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="overview" className="space-y-4">
                <TabsList className="bg-transparent h-auto p-0 flex flex-wrap gap-2">
                  <TabsTrigger 
                    value="overview"
                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none bg-transparent border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-3 py-2 gap-2"
                  >
                    <Info className="h-4 w-4 text-blue-500" />
                    Overview
                  </TabsTrigger>
                  <TabsTrigger 
                    value="howto"
                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none bg-transparent border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-3 py-2 gap-2"
                  >
                    <BookOpen className="h-4 w-4 text-green-500" />
                    How to Use
                  </TabsTrigger>
                  <TabsTrigger 
                    value="scenarios"
                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none bg-transparent border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-3 py-2 gap-2"
                  >
                    <Lightbulb className="h-4 w-4 text-amber-500" />
                    Scenarios
                  </TabsTrigger>
                  <TabsTrigger 
                    value="benchmarks"
                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none bg-transparent border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-3 py-2 gap-2"
                  >
                    <BarChart3 className="h-4 w-4 text-purple-500" />
                    Benchmarks
                  </TabsTrigger>
                  <TabsTrigger 
                    value="pitfalls"
                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none bg-transparent border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-3 py-2 gap-2"
                  >
                    <AlertTriangle className="h-4 w-4 text-red-500" />
                    Pitfalls
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-4">
                  {/* Why It Matters */}
                  <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                    <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2 flex items-center gap-2">
                      <Info className="h-4 w-4" />
                      Why This Matters
                    </h4>
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      {currentReport.whyItMatters}
                    </p>
                  </div>

                  {/* Key Metrics */}
                  <div>
                    <h4 className="font-medium mb-3 flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-primary" />
                      Key Metrics to Track
                    </h4>
                    <div className="grid md:grid-cols-2 gap-3">
                      {currentReport.keyMetrics.map((metric, idx) => (
                        <div key={idx} className="p-3 bg-muted rounded-lg">
                          <p className="font-medium text-sm">{metric.label}</p>
                          <p className="text-xs text-muted-foreground">{metric.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="howto" className="space-y-4">
                  <div className="bg-muted rounded-lg p-4">
                    <h4 className="font-medium mb-3 flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-primary" />
                      How to Use This Report Effectively
                    </h4>
                    <ol className="space-y-3">
                      {currentReport.howToUse.map((step, idx) => (
                        <li key={idx} className="flex gap-3">
                          <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center shrink-0 text-xs font-medium">
                            {idx + 1}
                          </span>
                          <span className="text-sm">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </TabsContent>

                <TabsContent value="scenarios" className="space-y-4">
                  <div className="space-y-4">
                    {currentReport.scenarios.map((scenario, idx) => (
                      <Card key={idx}>
                        <CardContent className="pt-4">
                          <div className="flex items-start gap-3">
                            <div className={`p-2 rounded-full ${idx === 0 ? "bg-traffic-red/10 text-traffic-red" : "bg-traffic-green/10 text-traffic-green"}`}>
                              {idx === 0 ? <AlertTriangle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                            </div>
                            <div>
                              <h5 className="font-medium">{scenario.title}</h5>
                              <p className="text-sm text-muted-foreground mt-1">{scenario.description}</p>
                              <div className={`mt-3 p-3 rounded-lg ${idx === 0 ? "bg-traffic-red/10" : "bg-traffic-green/10"}`}>
                                <p className="text-sm font-medium">
                                  <Lightbulb className="h-4 w-4 inline mr-2" />
                                  {scenario.outcome}
                                </p>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="benchmarks" className="space-y-4">
                  <div className="space-y-4">
                    {currentReport.examples.map((example, idx) => (
                      <div key={idx} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-sm">{example.metric}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <div className="p-3 bg-traffic-green/10 border border-traffic-green/30 rounded-lg text-center">
                            <CheckCircle2 className="h-4 w-4 text-traffic-green mx-auto mb-1" />
                            <p className="text-xs text-muted-foreground">Good</p>
                            <p className="font-medium text-sm text-traffic-green">{example.good}</p>
                          </div>
                          <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg text-center">
                            <AlertTriangle className="h-4 w-4 text-amber-500 mx-auto mb-1" />
                            <p className="text-xs text-muted-foreground">Warning</p>
                            <p className="font-medium text-sm text-amber-600">{example.warning}</p>
                          </div>
                          <div className="p-3 bg-traffic-red/10 border border-traffic-red/30 rounded-lg text-center">
                            <XCircle className="h-4 w-4 text-traffic-red mx-auto mb-1" />
                            <p className="text-xs text-muted-foreground">Critical</p>
                            <p className="font-medium text-sm text-traffic-red">{example.critical}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="pitfalls" className="space-y-4">
                  <div className="space-y-4">
                    {currentReport.pitfalls.map((pitfall, idx) => (
                      <div key={idx} className="border rounded-lg overflow-hidden">
                        <div className="bg-traffic-red/10 p-3 border-b border-traffic-red/20">
                          <div className="flex items-center gap-2">
                            <XCircle className="h-4 w-4 text-traffic-red" />
                            <span className="font-medium text-sm">Mistake: {pitfall.mistake}</span>
                          </div>
                        </div>
                        <div className="p-3 space-y-3">
                          <div>
                            <p className="text-xs text-muted-foreground uppercase tracking-wide">Consequence</p>
                            <p className="text-sm">{pitfall.consequence}</p>
                          </div>
                          <div className="bg-traffic-green/10 p-3 rounded-lg">
                            <p className="text-xs text-traffic-green uppercase tracking-wide mb-1">Solution</p>
                            <p className="text-sm font-medium">{pitfall.solution}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Disclaimer */}
      <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
        <div className="flex gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-800 dark:text-amber-200">
            <p className="font-medium mb-1">Educational Content Disclaimer</p>
            <p>
              The benchmarks, scenarios, and guidance provided are for <strong>educational purposes only</strong> and 
              represent general industry standards. Your agency's specific targets may vary based on size, services, 
              payer mix, and regional factors. <strong>Consult with your accountant or financial advisor</strong> for 
              advice specific to your situation.
            </p>
          </div>
        </div>
      </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}