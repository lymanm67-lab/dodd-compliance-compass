import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  Wallet,
  DollarSign,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Shield,
  FileText,
  Users,
  Building,
  Phone,
  ExternalLink,
  Calculator,
  CreditCard,
  PiggyBank,
  Landmark
} from "lucide-react";

const FINANCIAL_SERVICE_TYPES = [
  {
    id: "rep-payee",
    name: "Representative Payee Services",
    icon: Wallet,
    description: "Manage Social Security benefits (SSI/SSDI) for individuals who cannot manage their own finances",
    fundingSource: "Social Security Administration fee ($44-$93/month per beneficiary)",
    requirements: [
      "SSA approval as organizational payee",
      "Background checks for all staff handling funds",
      "Separate accounting for each beneficiary",
      "Annual accounting reports to SSA",
      "Bonding insurance required"
    ],
    services: [
      "Receive and manage SSI/SSDI payments",
      "Pay rent, utilities, and living expenses",
      "Maintain records and receipts",
      "Submit annual reports to SSA",
      "Coordinate with case managers"
    ],
    revenue: "$44-$93/month per individual",
    startupCost: "$5,000 - $15,000",
    tips: [
      "Start with existing clients you already serve",
      "Invest in proper accounting software (QuickBooks, specialized payee software)",
      "Create clear policies for handling requests",
      "Build relationships with SSA field offices"
    ]
  },
  {
    id: "financial-coaching",
    name: "Financial Literacy & Coaching",
    icon: TrendingUp,
    description: "Provide budgeting, money management, and financial education services to individuals with DD",
    fundingSource: "DODD waiver (Career Planning), County Board contracts, grant funding",
    requirements: [
      "Financial coaching certification (optional but recommended)",
      "DODD provider certification for waiver billing",
      "Curriculum development",
      "Background checks"
    ],
    services: [
      "One-on-one budget coaching",
      "Group financial literacy classes",
      "Bank account setup assistance",
      "Credit building education",
      "Savings goal planning"
    ],
    revenue: "$25-$50/hour (varies by funding)",
    startupCost: "$2,000 - $8,000",
    tips: [
      "Partner with local banks for financial education materials",
      "Use visual and accessible teaching methods",
      "Track outcomes—show funders impact on savings rates",
      "Offer family/guardian education sessions"
    ]
  },
  {
    id: "able-accounts",
    name: "ABLE Account Management",
    icon: PiggyBank,
    description: "Help individuals with disabilities open and manage tax-advantaged STABLE accounts (Ohio's ABLE program)",
    fundingSource: "Fee-based services, grant funding, County Board contracts",
    requirements: [
      "Knowledge of ABLE/STABLE program rules",
      "No specific certification required",
      "Understanding of SSI asset limits",
      "Privacy/confidentiality training"
    ],
    services: [
      "STABLE account enrollment assistance",
      "Contribution planning and strategy",
      "Investment option education",
      "Qualified disability expense guidance",
      "Coordination with benefits planning"
    ],
    revenue: "Consultation fees or bundled with financial coaching",
    startupCost: "$1,000 - $3,000",
    tips: [
      "Become familiar with stable.ohio.gov resources",
      "Partner with STABLE Ohio for training materials",
      "Combine with benefits planning services",
      "Help families understand gifting strategies"
    ]
  },
  {
    id: "benefits-planning",
    name: "Benefits Planning Services",
    icon: Calculator,
    description: "Help individuals navigate SSI, SSDI, Medicaid, and work incentives to maximize income without losing benefits",
    fundingSource: "DODD waiver (Benefits Planning), Ticket to Work, VR contracts",
    requirements: [
      "Community Work Incentives Coordinator (CWIC) certification (preferred)",
      "Comprehensive benefits planning training",
      "Understanding of SSA work incentives",
      "DODD provider certification"
    ],
    services: [
      "Benefits Analysis (SSI/SSDI/Medicaid)",
      "Work incentives planning and assistance",
      "PASS (Plan for Achieving Self-Support) development",
      "IRWE (Impairment-Related Work Expense) documentation",
      "Employment impact projections"
    ],
    revenue: "$75-$150/hour for specialized planning",
    startupCost: "$3,000 - $10,000 (including CWIC training)",
    tips: [
      "Get CWIC certification through Virginia Commonwealth University",
      "Partner with your local BPAO (Benefits Planning, Assistance, and Outreach)",
      "Build relationships with Vocational Rehabilitation",
      "Document outcomes—successful employment transitions"
    ]
  },
  {
    id: "trust-services",
    name: "Special Needs Trust Support",
    icon: Landmark,
    description: "Assist families and individuals in understanding and utilizing special needs trusts without jeopardizing benefits",
    fundingSource: "Fee-based consultation, attorney partnerships, pooled trust administration fees",
    requirements: [
      "Knowledge of special needs trust types",
      "Understanding of Medicaid/SSI rules",
      "Collaboration with attorneys",
      "Fiduciary responsibility training"
    ],
    services: [
      "Trust education for families",
      "Referrals to special needs attorneys",
      "Coordination with pooled trusts (OSNT, ONMT)",
      "Distribution request support",
      "Supplemental needs planning"
    ],
    revenue: "Consultation fees or partnership referral fees",
    startupCost: "$2,000 - $5,000",
    tips: [
      "Build relationships with special needs attorneys",
      "Partner with Ohio's pooled trusts for referrals",
      "Educate families early—before inheritances create problems",
      "Create informational workshops for families"
    ]
  }
];

const TECH_MONITORING_SERVICES = [
  {
    name: "Remote Support Services",
    description: "Technology-enabled monitoring and support using cameras, sensors, and communication devices",
    funding: "DODD waiver (Remote Support - $2.50-$5.00/15 min unit)",
    requirements: ["DODD Remote Support certification", "Technology infrastructure", "24/7 monitoring capability"]
  },
  {
    name: "GPS/Location Services",
    description: "Location monitoring for individuals who may wander or need location assistance",
    funding: "Adaptive equipment funding, family private pay, some waiver funding",
    requirements: ["Privacy protocols", "Family consent", "Emergency response procedures"]
  },
  {
    name: "Medication Management Tech",
    description: "Automated pill dispensers, reminder systems, and medication tracking",
    funding: "Nursing services billing, adaptive equipment, Medicaid DME",
    requirements: ["Nursing oversight", "Provider agreements", "HIPAA compliance"]
  },
  {
    name: "Smart Home Adaptations",
    description: "Voice-controlled devices, automated lighting, security systems for independence",
    funding: "Home modifications funding, adaptive equipment, assistive technology grants",
    requirements: ["Assessment process", "Installation capability", "Training provision"]
  }
];

const COMPLEX_NEEDS_FUNDING = [
  {
    category: "Behavioral Support Needs",
    sources: ["IO Waiver enhanced rates", "Level One Waiver", "ICF/IID", "OhioRISE"],
    additionalFunding: "Behavioral support add-on rates up to $15/hour additional"
  },
  {
    category: "Medical/Nursing Needs",
    sources: ["Medicaid State Plan nursing", "Private duty nursing", "IO Waiver nursing"],
    additionalFunding: "RN rates $50-$80/hour, LPN rates $35-$55/hour"
  },
  {
    category: "Dual Diagnosis (DD + Mental Health)",
    sources: ["OhioRISE wraparound", "Medicaid behavioral health", "County ADAMHS boards"],
    additionalFunding: "Intensive behavioral support and crisis services"
  },
  {
    category: "Aging/Geriatric Needs",
    sources: ["PASSPORT waiver", "Assisted Living waiver", "County levy funds"],
    additionalFunding: "Blended funding with aging services network"
  }
];

export function FinancialServicesProvider() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <Badge className="mb-4 bg-[hsl(var(--traffic-green))]/10 text-[hsl(var(--traffic-green))] border-[hsl(var(--traffic-green))]/30">
          <Wallet className="h-3 w-3 mr-1" />
          Financial Services for DD Providers
        </Badge>
        <h2 className="text-3xl font-bold mb-4">
          Become a Financial Services Provider
        </h2>
        <p className="text-muted-foreground max-w-3xl mx-auto">
          Expand your agency's impact by offering financial services to individuals with developmental 
          disabilities—from representative payee services to benefits planning and financial coaching.
        </p>
      </div>

      {/* Key Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Avg Additional Revenue", value: "$500-$2K", icon: DollarSign, desc: "per client/month" },
          { label: "Service Types", value: "5+", icon: Wallet, desc: "financial services" },
          { label: "Startup Range", value: "$1K-$15K", icon: Building, desc: "depending on service" },
          { label: "Certification", value: "Varies", icon: FileText, desc: "by service type" }
        ].map((stat, i) => (
          <Card key={i} className="text-center">
            <CardContent className="pt-6">
              <stat.icon className="h-8 w-8 mx-auto mb-2 text-primary" />
              <div className="text-2xl font-bold text-primary">{stat.value}</div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
              <div className="text-xs text-muted-foreground">{stat.desc}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Financial Service Types */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-primary" />
            Financial Service Types
          </CardTitle>
          <CardDescription>
            Explore different financial services you can offer to individuals with DD
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="multiple" className="space-y-4">
            {FINANCIAL_SERVICE_TYPES.map((service) => (
              <AccordionItem 
                key={service.id} 
                value={service.id} 
                className="border rounded-xl px-6 bg-gradient-to-r from-[hsl(var(--traffic-green))]/5 to-transparent"
              >
                <AccordionTrigger className="py-4">
                  <div className="flex items-start gap-4 text-left">
                    <div className="w-10 h-10 rounded-lg bg-[hsl(var(--traffic-green))]/10 flex items-center justify-center shrink-0">
                      <service.icon className="h-5 w-5 text-[hsl(var(--traffic-green))]" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">{service.name}</h3>
                      <p className="text-sm text-muted-foreground">{service.description}</p>
                    </div>
                    <Badge variant="outline" className="hidden md:inline-flex shrink-0">
                      {service.revenue}
                    </Badge>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pb-6">
                  <div className="space-y-6 pl-14">
                    <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
                      <p className="text-sm">
                        <strong className="text-amber-700">Funding Source:</strong>{" "}
                        <span className="text-muted-foreground">{service.fundingSource}</span>
                      </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                          <FileText className="h-4 w-4 text-primary" />
                          Requirements
                        </h4>
                        <ul className="space-y-1">
                          {service.requirements.map((req, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                              <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] shrink-0 mt-0.5" />
                              {req}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                          <Users className="h-4 w-4 text-primary" />
                          Services Provided
                        </h4>
                        <ul className="space-y-1">
                          {service.services.map((svc, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                              <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] shrink-0 mt-0.5" />
                              {svc}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-4 p-4 bg-muted/50 rounded-lg">
                      <div>
                        <div className="text-xs text-muted-foreground">Revenue Potential</div>
                        <div className="font-bold text-[hsl(var(--traffic-green))]">{service.revenue}</div>
                      </div>
                      <div>
                        <div className="text-xs text-muted-foreground">Startup Cost</div>
                        <div className="font-bold">{service.startupCost}</div>
                      </div>
                    </div>

                    <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                      <h4 className="font-semibold mb-2 text-primary">💡 Pro Tips</h4>
                      <ul className="space-y-1">
                        {service.tips.map((tip, i) => (
                          <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                            <span className="text-primary">•</span> {tip}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      {/* Technology Monitoring Services */}
      <Card className="bg-gradient-to-br from-accent/5 to-primary/5 border-accent/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-accent" />
            Technology Monitoring & Support Services
          </CardTitle>
          <CardDescription>
            Additional funding opportunities for tech-enabled support services
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            {TECH_MONITORING_SERVICES.map((service, i) => (
              <div key={i} className="p-4 rounded-lg bg-background border">
                <h4 className="font-semibold mb-2">{service.name}</h4>
                <p className="text-sm text-muted-foreground mb-3">{service.description}</p>
                <div className="p-2 rounded bg-[hsl(var(--traffic-green))]/10 text-sm mb-2">
                  <strong className="text-[hsl(var(--traffic-green))]">Funding:</strong>{" "}
                  <span className="text-muted-foreground">{service.funding}</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {service.requirements.map((req, j) => (
                    <Badge key={j} variant="outline" className="text-xs">
                      {req}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Complex Needs Funding */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-amber-600" />
            Additional Funding for Complex Needs
          </CardTitle>
          <CardDescription>
            Enhanced rates and additional funding sources for serving individuals with higher support needs
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {COMPLEX_NEEDS_FUNDING.map((category, i) => (
              <div key={i} className="p-4 rounded-lg border bg-muted/30">
                <h4 className="font-semibold mb-3">{category.category}</h4>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">Funding Sources:</p>
                    <div className="flex flex-wrap gap-2">
                      {category.sources.map((source, j) => (
                        <Badge key={j} variant="secondary" className="text-xs">
                          {source}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="p-3 rounded bg-[hsl(var(--traffic-green))]/10">
                    <p className="text-sm">
                      <strong className="text-[hsl(var(--traffic-green))]">Additional Funding:</strong>{" "}
                      <span className="text-muted-foreground">{category.additionalFunding}</span>
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Resources */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Phone className="h-4 w-4 text-primary" />
              Key Contacts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { name: "Social Security Administration (Rep Payee)", phone: "1-800-772-1213" },
              { name: "Ohio STABLE Accounts", phone: "1-800-439-1653" },
              { name: "Benefits Planning Assistance (BPAO)", phone: "Contact local DD Board" },
              { name: "Ohio Special Needs Trust", phone: "614-436-6678" }
            ].map((contact, i) => (
              <div key={i} className="flex justify-between items-center p-2 rounded bg-muted/50">
                <span className="text-sm">{contact.name}</span>
                <Badge variant="outline" className="text-xs">{contact.phone}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <ExternalLink className="h-4 w-4 text-primary" />
              Training Resources
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {[
              { name: "CWIC Certification (VCU)", url: "https://vcu-ntdc.org" },
              { name: "SSA Rep Payee Information", url: "https://www.ssa.gov/payee/" },
              { name: "Ohio STABLE Program", url: "https://stable.ohio.gov" },
              { name: "DODD Provider Certification", url: "https://dodd.ohio.gov" }
            ].map((link, i) => (
              <Button key={i} variant="ghost" size="sm" className="w-full justify-start" asChild>
                <a href={link.url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  {link.name}
                </a>
              </Button>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
