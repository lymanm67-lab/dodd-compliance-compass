import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { 
  Wallet, 
  DollarSign, 
  Calculator, 
  FileText, 
  CheckCircle2, 
  Users,
  ExternalLink,
  Clock,
  Shield,
  Lightbulb,
  CreditCard,
  PiggyBank,
  Receipt,
  Building2
} from "lucide-react";

interface ServiceSection {
  id: string;
  title: string;
  icon: React.ElementType;
  description: string;
  services: string[];
  requirements: string[];
  funding: string;
  revenueRange: string;
  tips: string[];
}

const MONEY_MANAGER_SECTIONS: ServiceSection[] = [
  {
    id: "rep-payee",
    title: "Representative Payee Services",
    icon: CreditCard,
    description: "Manage Social Security benefits on behalf of beneficiaries who need assistance handling their finances.",
    services: [
      "Receive and manage SSI/SSDI payments",
      "Pay for food, shelter, clothing, and medical needs",
      "Manage and save excess funds appropriately",
      "Keep accurate records of spending",
      "Report to Social Security Administration annually"
    ],
    requirements: [
      "Apply to SSA as organizational payee",
      "Pass background checks",
      "Maintain separate account for each beneficiary",
      "Submit annual accounting reports",
      "No felony convictions related to finances"
    ],
    funding: "SSA allows up to $49/month fee for organizational payees",
    revenueRange: "$30 - $49 per client/month",
    tips: [
      "Must be approved by Social Security Administration",
      "Keep meticulous records for SSA audits",
      "Open individual bank accounts for each beneficiary",
      "Create monthly spending plans with beneficiaries"
    ]
  },
  {
    id: "budgeting",
    title: "Budgeting & Bill Payment Support",
    icon: Calculator,
    description: "Help individuals understand and manage their money through personalized budgeting and bill management.",
    services: [
      "Create personalized monthly budgets",
      "Track income and expenses",
      "Set up automatic bill payments",
      "Teach money management skills",
      "Review and optimize spending habits"
    ],
    requirements: [
      "DODD certification for financial services",
      "Training in person-centered planning",
      "Understanding of benefits/income sources",
      "Basic financial literacy training credentials"
    ],
    funding: "Billable under Homemaker/Personal Care (HPC) or Community Integration",
    revenueRange: "$15 - $25 per hour (varies by waiver)",
    tips: [
      "Use visual budgeting tools for accessibility",
      "Connect with local banks offering accessible accounts",
      "Teach using real-life scenarios",
      "Document skill-building goals in ISP"
    ]
  },
  {
    id: "able-account",
    title: "ABLE Account Management",
    icon: PiggyBank,
    description: "Help individuals open and manage ABLE accounts to save money without affecting benefits eligibility.",
    services: [
      "Educate on ABLE account benefits and rules",
      "Assist with account enrollment",
      "Help set savings goals",
      "Monitor contributions and limits",
      "Support qualified disability expense tracking"
    ],
    requirements: [
      "Understanding of ABLE account regulations",
      "Knowledge of qualified disability expenses",
      "Training on Ohio's STABLE Account program",
      "DODD waiver service certification"
    ],
    funding: "Billable under Community Integration or Career Planning",
    revenueRange: "$15 - $25 per hour",
    tips: [
      "STABLE Account is Ohio's ABLE program",
      "Annual contribution limit: $18,000 (2024)",
      "Does not affect SSI eligibility up to $100,000",
      "Funds roll over year to year"
    ]
  },
  {
    id: "benefits-planning",
    title: "Benefits Planning & Assistance",
    icon: Shield,
    description: "Navigate the complex world of government benefits to maximize resources while maintaining eligibility.",
    services: [
      "Review current benefits packages",
      "Identify additional benefit eligibility",
      "Work Incentives Planning and Assistance (WIPA)",
      "Coordinate benefits with earned income",
      "Appeal denied benefits"
    ],
    requirements: [
      "Certified Work Incentives Counselor (preferred)",
      "Understanding of SSI/SSDI rules",
      "Knowledge of Medicaid eligibility",
      "Training in benefits counseling"
    ],
    funding: "WIPA grants, waiver services, or private pay",
    revenueRange: "$50 - $150 per consultation",
    tips: [
      "Partner with local WIPA programs",
      "Stay current on benefits rule changes",
      "Document all benefits discussions",
      "Connect with JFS and SSA offices"
    ]
  },
  {
    id: "trust-support",
    title: "Special Needs Trust Coordination",
    icon: Building2,
    description: "Help families and individuals understand and work with special needs trusts to protect benefits.",
    services: [
      "Educate on trust types and purposes",
      "Coordinate with trust administrators",
      "Request trust disbursements appropriately",
      "Track trust-funded expenses",
      "Connect families with trust attorneys"
    ],
    requirements: [
      "Understanding of special needs trust rules",
      "Relationship with disability attorneys",
      "Knowledge of allowable trust expenses",
      "Documentation skills"
    ],
    funding: "Trust administration fees or waiver billing",
    revenueRange: "Varies by trust arrangement",
    tips: [
      "First-party vs third-party trusts have different rules",
      "Pooled trusts available for smaller amounts",
      "Ohio Pooled Trust at OSILC",
      "Never provide legal advice—refer to attorneys"
    ]
  }
];

export function MoneyManagerServices() {
  return (
    <div className="space-y-6">
      {/* Header Card */}
      <Card className="border-[hsl(var(--chart-4))]/30 bg-gradient-to-br from-[hsl(var(--chart-4))]/5 to-background">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-[hsl(var(--chart-4))]" />
            Money Manager Services
          </CardTitle>
          <CardDescription>
            Financial support services for individuals with developmental disabilities—budgeting, 
            benefits, and bill management
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <div className="p-4 bg-[hsl(var(--traffic-green))]/5 rounded-lg border border-[hsl(var(--traffic-green))]/20 text-center">
              <DollarSign className="h-8 w-8 mx-auto text-[hsl(var(--traffic-green))] mb-2" />
              <h4 className="font-semibold">Billable Services</h4>
              <p className="text-sm text-muted-foreground">
                Most services billable under DODD waivers
              </p>
            </div>
            <div className="p-4 bg-primary/5 rounded-lg border border-primary/20 text-center">
              <Users className="h-8 w-8 mx-auto text-primary mb-2" />
              <h4 className="font-semibold">High Demand</h4>
              <p className="text-sm text-muted-foreground">
                Growing need for financial support
              </p>
            </div>
            <div className="p-4 bg-accent/5 rounded-lg border border-accent/20 text-center">
              <Shield className="h-8 w-8 mx-auto text-accent mb-2" />
              <h4 className="font-semibold">Protect Benefits</h4>
              <p className="text-sm text-muted-foreground">
                Help maintain SSI/Medicaid eligibility
              </p>
            </div>
          </div>

          <Button variant="outline" className="gap-2" asChild>
            <a 
              href="https://dodd.ohio.gov/search/?search_query=Money+Manager+services" 
              target="_blank" 
              rel="noopener noreferrer"
            >
              <ExternalLink className="h-4 w-4" />
              DODD Money Manager Resources
            </a>
          </Button>
        </CardContent>
      </Card>

      {/* Service Sections */}
      <Accordion type="single" collapsible className="space-y-4">
        {MONEY_MANAGER_SECTIONS.map((section) => (
          <AccordionItem 
            key={section.id} 
            value={section.id} 
            className="border rounded-xl overflow-hidden"
          >
            <AccordionTrigger className="px-6 py-4 hover:no-underline bg-muted/30">
              <div className="flex items-center gap-4 w-full">
                <div className="w-10 h-10 rounded-lg bg-[hsl(var(--chart-4))]/10 flex items-center justify-center shrink-0">
                  <section.icon className="h-5 w-5 text-[hsl(var(--chart-4))]" />
                </div>
                <div className="flex-1 text-left">
                  <h3 className="font-semibold">{section.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-1">{section.description}</p>
                </div>
                <Badge variant="outline" className="hidden md:block mr-4 bg-[hsl(var(--traffic-green))]/10 text-[hsl(var(--traffic-green))] border-[hsl(var(--traffic-green))]/30">
                  {section.revenueRange}
                </Badge>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-6 pb-6">
              <div className="grid md:grid-cols-2 gap-6 pt-4">
                {/* Services Provided */}
                <div>
                  <h4 className="font-semibold flex items-center gap-2 mb-3">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))]" />
                    Services Provided
                  </h4>
                  <ul className="space-y-2">
                    {section.services.map((service, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <span className="text-[hsl(var(--traffic-green))]">•</span>
                        <span className="text-muted-foreground">{service}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Requirements */}
                <div>
                  <h4 className="font-semibold flex items-center gap-2 mb-3">
                    <FileText className="h-4 w-4 text-primary" />
                    Requirements
                  </h4>
                  <ul className="space-y-2">
                    {section.requirements.map((req, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <span className="text-primary">•</span>
                        <span className="text-muted-foreground">{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Funding & Revenue */}
              <div className="grid md:grid-cols-2 gap-4 mt-6">
                <div className="p-3 bg-muted/50 rounded-lg">
                  <h5 className="font-medium text-sm flex items-center gap-2 mb-1">
                    <Receipt className="h-4 w-4 text-muted-foreground" />
                    Funding Source
                  </h5>
                  <p className="text-sm text-muted-foreground">{section.funding}</p>
                </div>
                <div className="p-3 bg-[hsl(var(--traffic-green))]/5 rounded-lg border border-[hsl(var(--traffic-green))]/20">
                  <h5 className="font-medium text-sm flex items-center gap-2 mb-1">
                    <DollarSign className="h-4 w-4 text-[hsl(var(--traffic-green))]" />
                    Revenue Potential
                  </h5>
                  <p className="text-sm font-semibold text-[hsl(var(--traffic-green))]">{section.revenueRange}</p>
                </div>
              </div>

              {/* Tips */}
              <div className="mt-6 p-4 bg-amber-500/5 border border-amber-500/20 rounded-lg">
                <h5 className="font-medium flex items-center gap-2 mb-3">
                  <Lightbulb className="h-4 w-4 text-amber-600" />
                  Provider Tips
                </h5>
                <ul className="space-y-2">
                  {section.tips.map((tip, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <span className="text-amber-600">→</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      {/* Getting Started */}
      <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-primary" />
            Getting Started as a Money Manager
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="font-semibold">Steps to Begin</h4>
              <ol className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0">1</span>
                  Identify which services you'll offer
                </li>
                <li className="flex items-start gap-2">
                  <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0">2</span>
                  Complete required DODD certifications
                </li>
                <li className="flex items-start gap-2">
                  <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0">3</span>
                  Get financial counseling training if offering benefits planning
                </li>
                <li className="flex items-start gap-2">
                  <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0">4</span>
                  Apply to SSA if becoming Rep Payee
                </li>
                <li className="flex items-start gap-2">
                  <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0">5</span>
                  Set up appropriate record-keeping systems
                </li>
              </ol>
            </div>
            <div className="space-y-4">
              <h4 className="font-semibold">Helpful Resources</h4>
              <div className="space-y-2">
                <Button variant="outline" size="sm" className="w-full justify-start gap-2" asChild>
                  <a href="https://www.ssa.gov/payee/" target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4" />
                    SSA Representative Payee Program
                  </a>
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start gap-2" asChild>
                  <a href="https://www.stableaccount.com/" target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4" />
                    Ohio STABLE Account (ABLE)
                  </a>
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start gap-2" asChild>
                  <a href="https://osilc.org/ohio-pooled-trust/" target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4" />
                    Ohio Pooled Trust
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
