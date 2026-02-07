import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  DollarSign, 
  FileText, 
  ExternalLink, 
  HelpCircle, 
  Search,
  CreditCard,
  Receipt,
  AlertTriangle,
  CheckCircle,
  FileCheck,
  Clock,
  Users,
  Building2,
  Calculator,
  Shield,
  BarChart3,
  Bell,
  ChevronDown,
  Send,
  FileSearch,
  Upload,
  CalendarDays,
  TrendingUp,
  Download
} from "lucide-react";
import { BillingRateCalculator } from "./BillingRateCalculator";
import { EVVComplianceTracker } from "./EVVComplianceTracker";
import { ClaimsDashboard } from "./billable/ClaimsDashboard";
import { BillingReminderNotifications } from "./BillingReminderNotifications";
import { MITSClaimSubmission } from "./billable/MITSClaimSubmission";
import { DenialPatternAnalyzer } from "./billable/DenialPatternAnalyzer";
import { EVVClaimMatcher } from "./billable/EVVClaimMatcher";
import { ClaimResubmission } from "./billable/ClaimResubmission";
import { BillingHealthExport } from "./billable/BillingHealthExport";
import { EVVVendorImport } from "./billable/EVVVendorImport";
import { BillingCalendar } from "./billable/BillingCalendar";
import { BulkClaimExport } from "./billable/BulkClaimExport";
import { BillingAnalyticsDashboard } from "./billable/BillingAnalyticsDashboard";
import { CalendarEmailAlerts } from "./billable/CalendarEmailAlerts";
import { BillingDemoData } from "./billable/BillingDemoData";

// Billing categories with resources
const billingCategories = [
  {
    id: "waiver-billing",
    title: "Waiver Billing & Reimbursement",
    icon: CreditCard,
    description: "Medicaid waiver billing procedures, rates, and documentation requirements",
    resources: [
      {
        name: "Waiver Reimbursement Overview",
        url: "https://dodd.ohio.gov/providers/waiver-reimbursement",
        description: "Complete guide to waiver service reimbursement procedures",
        critical: true,
      },
      {
        name: "Rate Tables & Fee Schedules",
        url: "https://dodd.ohio.gov/search/?search_query=billing+rates",
        description: "Current billing rates for all waiver services",
        critical: true,
      },
      {
        name: "Service Documentation Requirements",
        url: "https://dodd.ohio.gov/providers/waiver-reimbursement",
        description: "Documentation standards for billable services",
        critical: true,
      },
      {
        name: "Prior Authorization Requirements",
        url: "https://dodd.ohio.gov/search/?search_query=prior+authorization",
        description: "When and how to obtain prior authorization for services",
        critical: false,
      },
    ],
  },
  {
    id: "claims-processing",
    title: "Claims Processing & Submission",
    icon: FileCheck,
    description: "How to submit claims, track status, and resolve issues",
    resources: [
      {
        name: "MITS Provider Portal",
        url: "https://ohiomits.com/",
        description: "Ohio Medicaid Information Technology System for claims submission",
        critical: true,
      },
      {
        name: "Claims Submission Guide",
        url: "https://dodd.ohio.gov/search/?search_query=claims+submission",
        description: "Step-by-step guide for submitting waiver claims",
        critical: true,
      },
      {
        name: "Claim Status Inquiry",
        url: "https://dodd.ohio.gov/search/?search_query=claim+status",
        description: "How to check the status of submitted claims",
        critical: false,
      },
      {
        name: "Timely Filing Requirements",
        url: "https://dodd.ohio.gov/search/?search_query=timely+filing",
        description: "Deadlines for claim submission and late filing policies",
        critical: true,
      },
    ],
  },
  {
    id: "denials-appeals",
    title: "Denials & Appeals",
    icon: AlertTriangle,
    description: "Understanding claim denials and the appeals process",
    resources: [
      {
        name: "Common Denial Reasons",
        url: "https://dodd.ohio.gov/search/?search_query=claim+denial",
        description: "Most frequent reasons for claim denials and how to prevent them",
        critical: true,
      },
      {
        name: "Appeals Process Guide",
        url: "https://dodd.ohio.gov/search/?search_query=appeal",
        description: "How to appeal denied claims",
        critical: true,
      },
      {
        name: "Reconsideration Request Form",
        url: "https://dodd.ohio.gov/search/?search_query=reconsideration",
        description: "Forms and procedures for requesting claim reconsideration",
        critical: false,
      },
    ],
  },
  {
    id: "evv",
    title: "Electronic Visit Verification (EVV)",
    icon: Clock,
    description: "EVV requirements, systems, and compliance",
    resources: [
      {
        name: "EVV Overview & Requirements",
        url: "https://dodd.ohio.gov/search/?search_query=EVV",
        description: "Complete guide to Ohio's EVV requirements for waiver services",
        critical: true,
      },
      {
        name: "Approved EVV Vendors",
        url: "https://dodd.ohio.gov/search/?search_query=EVV+vendor",
        description: "List of approved EVV system vendors in Ohio",
        critical: false,
      },
      {
        name: "EVV Compliance Checklist",
        url: "https://dodd.ohio.gov/search/?search_query=EVV+compliance",
        description: "Ensure your EVV practices meet state requirements",
        critical: true,
      },
      {
        name: "EVV Exemptions & Exceptions",
        url: "https://dodd.ohio.gov/search/?search_query=EVV+exception",
        description: "When and how to request EVV exemptions",
        critical: false,
      },
    ],
  },
  {
    id: "service-specific",
    title: "Service-Specific Billing",
    icon: Users,
    description: "Billing guidance for specific waiver services",
    resources: [
      {
        name: "Homemaker Personal Care (HPC)",
        url: "https://dodd.ohio.gov/search/?search_query=homemaker+personal+care+billing",
        description: "Billing procedures for HPC services",
        critical: true,
      },
      {
        name: "Respite Care Billing",
        url: "https://dodd.ohio.gov/search/?search_query=respite+billing",
        description: "Camp respite, in-home respite, and out-of-home respite billing",
        critical: true,
      },
      {
        name: "Day Services Billing",
        url: "https://dodd.ohio.gov/search/?search_query=adult+day+billing",
        description: "Adult day support and vocational habilitation billing",
        critical: false,
      },
      {
        name: "Transportation Billing",
        url: "https://dodd.ohio.gov/search/?search_query=transportation+billing",
        description: "Non-medical transportation billing requirements",
        critical: false,
      },
      {
        name: "Remote Support Billing",
        url: "https://dodd.ohio.gov/search/?search_query=remote+support+billing",
        description: "Technology-based remote support service billing",
        critical: false,
      },
    ],
  },
  {
    id: "county-board",
    title: "County Board & Local Funding",
    icon: Building2,
    description: "Local funding, county board billing, and coordination",
    resources: [
      {
        name: "County Board Directory",
        url: "https://dodd.ohio.gov/county-boards",
        description: "Contact information for all 88 county boards",
        critical: true,
      },
      {
        name: "Local Match Requirements",
        url: "https://dodd.ohio.gov/search/?search_query=local+match",
        description: "Understanding local match funding for waiver services",
        critical: false,
      },
      {
        name: "TCM (Targeted Case Management) Billing",
        url: "https://dodd.ohio.gov/search/?search_query=TCM+billing",
        description: "Case management billing for SSAs",
        critical: false,
      },
    ],
  },
];

// Top 10 billing FAQs with links
interface BillingFaq {
  question: string;
  answer: string;
  links?: { text: string; url: string; internal?: boolean }[];
}

const billingFaqs: BillingFaq[] = [
  {
    question: "What is the deadline for submitting Medicaid waiver claims?",
    answer: "Ohio Medicaid requires claims to be submitted within 365 days from the date of service. However, it's best practice to submit claims within 30 days to ensure timely reimbursement and identify any issues early. Late submissions may be denied, and appeals have strict timelines.",
    links: [
      { text: "Timely Filing Requirements", url: "https://dodd.ohio.gov/search/?search_query=timely+filing" },
      { text: "MITS Provider Portal", url: "https://ohiomits.com/" },
    ],
  },
  {
    question: "Why was my claim denied for 'no prior authorization'?",
    answer: "Some waiver services require prior authorization before they can be billed. Check the Prior Authorization Requirements on the DODD website for your specific service type. If authorization was obtained, ensure the authorization number is correctly entered on the claim and the dates of service fall within the authorized period.",
    links: [
      { text: "Prior Authorization Requirements", url: "https://dodd.ohio.gov/search/?search_query=prior+authorization" },
      { text: "Common Denial Codes", url: "https://dodd.ohio.gov/search/?search_query=claim+denial" },
    ],
  },
  {
    question: "How do I correct a billing error after submission?",
    answer: "You can submit a claim adjustment through MITS (Ohio Medicaid Information Technology System). For minor errors, void the original claim and resubmit a corrected claim. For complex issues, contact the MITS Provider Helpdesk at 1-800-686-1516 for guidance.",
    links: [
      { text: "MITS Provider Portal", url: "https://ohiomits.com/" },
      { text: "Claims Adjustment Guide", url: "https://dodd.ohio.gov/search/?search_query=claim+adjustment" },
    ],
  },
  {
    question: "What documentation is required for billable services?",
    answer: "Per OAC 5123-9-33, service documentation must include: the date of service, start and end times, description of services provided, location, name of the individual served, signature of staff providing service, and how the service relates to ISP goals. Documentation must be completed contemporaneously or within 24 hours.",
    links: [
      { text: "OAC 5123-9-33 (Service Documentation)", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-9-33" },
      { text: "2026 Documentation Changes", url: "/dodd-forms", internal: true },
    ],
  },
  {
    question: "How does EVV affect my billing?",
    answer: "Electronic Visit Verification (EVV) is required for in-home waiver services. EVV data must match your billing claims - discrepancies in times, dates, or locations can result in claim denials. Ensure your EVV vendor is approved by Ohio DODD and that staff are properly trained on check-in/check-out procedures.",
    links: [
      { text: "EVV Requirements Overview", url: "https://dodd.ohio.gov/search/?search_query=EVV" },
      { text: "2026 EVV Rule Changes", url: "/dodd-forms", internal: true },
      { text: "Approved EVV Vendors", url: "https://dodd.ohio.gov/search/?search_query=EVV+vendor" },
    ],
  },
  {
    question: "Can I bill for services provided by family members?",
    answer: "Ohio Medicaid has specific rules about billing for services provided by family members or legal guardians. Generally, spouses cannot be paid providers, and parents can only provide certain services for adult children under specific waivers (like SELF). Contact your county board SSA for guidance on your specific situation.",
    links: [
      { text: "Self-Directed Services (SELF Waiver)", url: "https://dodd.ohio.gov/search/?search_query=SELF+waiver" },
      { text: "County Board Directory", url: "https://dodd.ohio.gov/county-boards" },
    ],
  },
  {
    question: "What are the current billing rates for HPC services?",
    answer: "HPC (Homemaker Personal Care) rates vary by waiver type and service level. Current rates are published in the DODD rate tables. As of 2024, typical HPC rates range from $5-8 per unit (15 minutes). Always verify current rates on the DODD Waiver Reimbursement page as rates may change annually.",
    links: [
      { text: "Rate Tables & Fee Schedules", url: "https://dodd.ohio.gov/search/?search_query=billing+rates" },
      { text: "Waiver Reimbursement Overview", url: "https://dodd.ohio.gov/providers/waiver-reimbursement" },
      { text: "Use Our Rate Calculator", url: "#calculator", internal: true },
    ],
  },
  {
    question: "How do I bill for transportation services?",
    answer: "Non-medical transportation can be billed per trip or per mile depending on the waiver and authorization. Documentation must include the purpose of the trip (must relate to ISP goals), origin, destination, mileage, and date. Some waivers require trips to be authorized in the ISP.",
    links: [
      { text: "Transportation Billing Guide", url: "https://dodd.ohio.gov/search/?search_query=transportation+billing" },
      { text: "OAC 5123-9-33 Requirements", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-9-33" },
    ],
  },
  {
    question: "What happens if I miss the timely filing deadline?",
    answer: "Claims submitted after 365 days are automatically denied and generally cannot be appealed. In rare cases involving documented system errors or other exceptional circumstances, you may submit a request for exception consideration to Ohio Medicaid. Prevention through regular billing cycles is the best approach.",
    links: [
      { text: "Exception Request Process", url: "https://dodd.ohio.gov/search/?search_query=filing+exception" },
      { text: "MITS Provider Helpdesk", url: "https://ohiomits.com/" },
    ],
  },
  {
    question: "How do I check the status of a submitted claim?",
    answer: "Log into the MITS Provider Portal (ohiomits.com) to check claim status. Claims typically process within 30 days. Status options include: Paid, Denied, Pending, or Suspended. For denied or suspended claims, review the Explanation of Benefits (EOB) for specific denial codes and required actions.",
    links: [
      { text: "MITS Provider Portal", url: "https://ohiomits.com/" },
      { text: "EOB Denial Code Reference", url: "https://dodd.ohio.gov/search/?search_query=denial+code" },
    ],
  },
];

export function BillingResourcesSection() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("categories");
  const [showAllFaqs, setShowAllFaqs] = useState(false);

  const filteredCategories = billingCategories.map(category => ({
    ...category,
    resources: category.resources.filter(resource =>
      resource.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.description.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(category => category.resources.length > 0 || searchQuery === "");

  const filteredFaqs = billingFaqs.filter(faq =>
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-green-500/20 bg-green-500/5">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="p-3 rounded-lg bg-green-500/10 text-green-600 dark:text-green-400">
              <DollarSign className="w-8 h-8" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-lg">Ohio DODD Billing Resources</h3>
              <p className="text-sm text-muted-foreground">
                Comprehensive billing guidance, claim submission help, and answers to common billing questions
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <BillingDemoData />
              <Button asChild variant="outline">
                <a 
                  href="https://dodd.ohio.gov/search/?search_query=billing" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="gap-2"
                >
                  <Search className="w-4 h-4" />
                  Search DODD Billing
                  <ExternalLink className="w-4 h-4" />
                </a>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
        <Input
          placeholder="Search billing resources and FAQs..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-6 md:grid-cols-12 gap-1">
          <TabsTrigger value="categories" className="gap-1">
            <FileText className="w-4 h-4" />
            <span className="hidden md:inline">Resources</span>
          </TabsTrigger>
          <TabsTrigger value="calculator" className="gap-1">
            <Calculator className="w-4 h-4" />
            <span className="hidden md:inline">Rates</span>
          </TabsTrigger>
          <TabsTrigger value="evv" className="gap-1">
            <Shield className="w-4 h-4" />
            <span className="hidden md:inline">EVV</span>
          </TabsTrigger>
          <TabsTrigger value="import" className="gap-1">
            <Upload className="w-4 h-4" />
            <span className="hidden md:inline">Import</span>
          </TabsTrigger>
          <TabsTrigger value="claims" className="gap-1">
            <BarChart3 className="w-4 h-4" />
            <span className="hidden md:inline">Claims</span>
          </TabsTrigger>
          <TabsTrigger value="analytics" className="gap-1">
            <TrendingUp className="w-4 h-4" />
            <span className="hidden md:inline">Analytics</span>
          </TabsTrigger>
          <TabsTrigger value="export" className="gap-1">
            <Download className="w-4 h-4" />
            <span className="hidden md:inline">Export</span>
          </TabsTrigger>
          <TabsTrigger value="submit" className="gap-1">
            <Send className="w-4 h-4" />
            <span className="hidden md:inline">MITS</span>
          </TabsTrigger>
          <TabsTrigger value="denials" className="gap-1">
            <FileSearch className="w-4 h-4" />
            <span className="hidden md:inline">Denials</span>
          </TabsTrigger>
          <TabsTrigger value="calendar" className="gap-1">
            <CalendarDays className="w-4 h-4" />
            <span className="hidden md:inline">Calendar</span>
          </TabsTrigger>
          <TabsTrigger value="reminders" className="gap-1">
            <Bell className="w-4 h-4" />
            <span className="hidden md:inline">Alerts</span>
          </TabsTrigger>
          <TabsTrigger value="faq" className="gap-1">
            <HelpCircle className="w-4 h-4" />
            <span className="hidden md:inline">FAQ</span>
          </TabsTrigger>
        </TabsList>

        {/* Calculator Tab */}
        <TabsContent value="calculator">
          <BillingRateCalculator />
        </TabsContent>

        {/* EVV Tab */}
        <TabsContent value="evv" className="space-y-4">
          <EVVClaimMatcher />
          <EVVComplianceTracker />
        </TabsContent>

        {/* EVV Import Tab */}
        <TabsContent value="import">
          <EVVVendorImport />
        </TabsContent>

        {/* Claims Dashboard Tab */}
        <TabsContent value="claims" className="space-y-4">
          <ClaimsDashboard />
          <div className="grid md:grid-cols-2 gap-4">
            <ClaimResubmission />
            <BillingHealthExport />
          </div>
        </TabsContent>

        {/* Analytics Dashboard Tab */}
        <TabsContent value="analytics">
          <BillingAnalyticsDashboard />
        </TabsContent>

        {/* Bulk Export Tab */}
        <TabsContent value="export">
          <BulkClaimExport />
        </TabsContent>

        {/* MITS Submission Tab */}
        <TabsContent value="submit">
          <MITSClaimSubmission />
        </TabsContent>

        {/* Denial Pattern Analyzer Tab */}
        <TabsContent value="denials">
          <DenialPatternAnalyzer />
        </TabsContent>

        {/* Billing Calendar Tab */}
        <TabsContent value="calendar" className="space-y-6">
          <BillingCalendar />
          <CalendarEmailAlerts />
        </TabsContent>

        {/* Billing Reminders Tab */}
        <TabsContent value="reminders">
          <BillingReminderNotifications />
        </TabsContent>

        {/* Categories Tab */}
        <TabsContent value="categories" className="space-y-4">
          {filteredCategories.length === 0 && searchQuery ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-semibold mb-2">No results found</h3>
                <p className="text-muted-foreground text-sm">
                  Try adjusting your search or browse all categories
                </p>
                <Button variant="outline" className="mt-4" onClick={() => setSearchQuery("")}>
                  Clear Search
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Accordion type="multiple" className="space-y-4">
              {filteredCategories.map((category) => {
                const Icon = category.icon;
                return (
                  <AccordionItem 
                    key={category.id} 
                    value={category.id}
                    className="border rounded-lg px-4"
                  >
                    <AccordionTrigger className="hover:no-underline py-4">
                      <div className="flex items-center gap-3 text-left">
                        <div className="p-2 rounded-lg bg-primary/10 text-primary">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-semibold">{category.title}</div>
                          <div className="text-sm text-muted-foreground font-normal">
                            {category.description}
                          </div>
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pb-4">
                      <div className="space-y-3 pt-2">
                        {category.resources.map((resource, idx) => (
                          <a
                            key={idx}
                            href={resource.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-start gap-4 p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors group"
                          >
                            <div className="p-2 rounded-lg bg-muted text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                              <FileText className="w-4 h-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-medium text-foreground">{resource.name}</h4>
                                {resource.critical && (
                                  <Badge variant="destructive" className="text-xs">Essential</Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground">{resource.description}</p>
                            </div>
                            <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary flex-shrink-0 mt-1" />
                          </a>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          )}

          {/* Quick Tips */}
          <Card className="bg-accent/5 border-accent/20">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                Billing Best Practices
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Submit claims within 30 days of service for optimal cash flow</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Verify authorization before providing services that require prior auth</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Complete service documentation the same day or within 24 hours</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Run EVV discrepancy reports weekly to catch issues early</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Keep denial rates under 5% by auditing documentation regularly</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </TabsContent>

        {/* FAQ Tab */}
        <TabsContent value="faq" className="space-y-4">
          {filteredFaqs.length === 0 && searchQuery ? (
            <Card>
              <CardContent className="p-8 text-center">
                <HelpCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-semibold mb-2">No matching FAQs</h3>
                <p className="text-muted-foreground text-sm">
                  Try different search terms or browse all FAQs
                </p>
                <Button variant="outline" className="mt-4" onClick={() => setSearchQuery("")}>
                  Clear Search
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-primary" />
                    Top Billing Questions
                  </CardTitle>
                  <CardDescription>
                    Answers to the most common billing questions from Ohio DODD & HCBS providers
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Accordion type="single" collapsible className="space-y-2">
                    {(showAllFaqs ? filteredFaqs : filteredFaqs.slice(0, 5)).map((faq, index) => (
                      <AccordionItem 
                        key={index} 
                        value={`faq-${index}`}
                        className="border rounded-lg px-4"
                      >
                        <AccordionTrigger className="hover:no-underline text-left py-4">
                          <div className="flex items-start gap-3">
                            <Badge variant="outline" className="flex-shrink-0 mt-0.5">
                              Q{index + 1}
                            </Badge>
                            <span className="font-medium">{faq.question}</span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="pb-4 pt-2">
                          <div className="pl-10 space-y-3">
                            <p className="text-muted-foreground leading-relaxed">
                              {faq.answer}
                            </p>
                            {faq.links && faq.links.length > 0 && (
                              <div className="flex flex-wrap gap-2 pt-2 border-t">
                                {faq.links.map((link, linkIdx) => (
                                  link.internal ? (
                                    <Button key={linkIdx} variant="link" size="sm" className="h-auto p-0 text-xs" asChild>
                                      <a href={link.url}>{link.text}</a>
                                    </Button>
                                  ) : (
                                    <Button key={linkIdx} variant="link" size="sm" className="h-auto p-0 text-xs gap-1" asChild>
                                      <a href={link.url} target="_blank" rel="noopener noreferrer">
                                        {link.text}
                                        <ExternalLink className="w-3 h-3" />
                                      </a>
                                    </Button>
                                  )
                                ))}
                              </div>
                            )}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                  
                  {/* See More / See Less Button */}
                  {filteredFaqs.length > 5 && (
                    <div className="flex justify-center mt-4">
                      <Button
                        variant="outline"
                        onClick={() => setShowAllFaqs(!showAllFaqs)}
                        className="gap-2"
                      >
                        <ChevronDown className={`w-4 h-4 transition-transform ${showAllFaqs ? 'rotate-180' : ''}`} />
                        {showAllFaqs ? "Show Less" : `See ${filteredFaqs.length - 5} More Questions`}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Additional Help */}
              <Card className="bg-primary/5 border-primary/20">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center gap-4">
                    <Receipt className="w-10 h-10 text-primary flex-shrink-0" />
                    <div className="flex-1">
                      <h3 className="font-semibold">Need More Billing Help?</h3>
                      <p className="text-sm text-muted-foreground">
                        Contact the MITS Provider Helpdesk at 1-800-686-1516 or visit the DODD Provider Support page
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button asChild variant="outline">
                        <a href="https://ohiomits.com/" target="_blank" rel="noopener noreferrer">
                          MITS Portal
                          <ExternalLink className="w-4 h-4 ml-2" />
                        </a>
                      </Button>
                      <Button asChild>
                        <a href="/billable-services">
                          Revenue Guide
                        </a>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
