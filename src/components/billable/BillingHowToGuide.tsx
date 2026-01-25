import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { 
  FileText, 
  Globe, 
  Calculator, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight,
  ClipboardList,
  DollarSign,
  Clock,
  Laptop,
  BookOpen,
  Target,
  Lightbulb,
  ExternalLink
} from "lucide-react";

interface BillingScenario {
  id: string;
  title: string;
  serviceType: string;
  description: string;
  steps: string[];
  tools: string[];
  doddPortalPath: string;
  tips: string[];
  commonMistakes: string[];
}

const billingScenarios: BillingScenario[] = [
  {
    id: "hpc-billing",
    title: "Billing Homemaker/Personal Care (HPC)",
    serviceType: "HPC",
    description: "Step-by-step guide to billing for daily living assistance services",
    steps: [
      "Verify the individual's ISP includes HPC services with approved units",
      "Complete the service as documented in the ISP",
      "Record EVV check-in/check-out using your approved EVV system",
      "Complete daily service documentation within 24 hours",
      "Submit claim to County Board within timely filing limits (usually 365 days)",
      "Monitor claim status and respond to any requests for additional information"
    ],
    tools: [
      "EVV System (Sandata, Therap, HHAeXchange, etc.)",
      "DODD Provider Portal",
      "Agency billing software",
      "Service documentation forms"
    ],
    doddPortalPath: "Provider Portal → Billing → HCBS Claims",
    tips: [
      "Always verify EVV records match your service documentation",
      "Bill only for services rendered and documented",
      "Keep copies of all ISP pages authorizing your services",
      "Set up automatic eligibility verification before each billing cycle"
    ],
    commonMistakes: [
      "Billing for units not authorized in the ISP",
      "Missing EVV records or manual overrides without documentation",
      "Late submissions beyond timely filing limits",
      "Billing during inpatient hospital stays"
    ]
  },
  {
    id: "residential-billing",
    title: "Billing Residential Services",
    serviceType: "Residential",
    description: "How to bill for group home and residential habilitation services",
    steps: [
      "Confirm residential certification is current and matches service location",
      "Verify ISP authorization for residential services and staffing level",
      "Document daily services including all required elements",
      "Track bed-hold days separately with proper documentation",
      "Submit monthly billing to County Board SSA",
      "Reconcile payments and address any discrepancies"
    ],
    tools: [
      "DODD Provider Portal",
      "Residential daily documentation system",
      "Incident reporting system",
      "Monthly billing templates"
    ],
    doddPortalPath: "Provider Portal → Billing → Residential Claims",
    tips: [
      "Bill at the correct staffing tier based on ISP",
      "Document bed-hold days immediately with reason codes",
      "Track any changes in individual acuity that may affect rates",
      "Maintain separate room and board accounting"
    ],
    commonMistakes: [
      "Billing for days the individual was hospitalized without bed-hold approval",
      "Incorrect staffing tier claims",
      "Missing required incident reports that affect billing",
      "Not separating room and board from service costs"
    ]
  },
  {
    id: "transportation-billing",
    title: "Billing Non-Medical Transportation",
    serviceType: "NMT",
    description: "Properly billing for community transportation services",
    steps: [
      "Confirm transportation is authorized in the individual's ISP",
      "Document trip details: origin, destination, purpose, mileage",
      "Record start and end times for each trip",
      "Bill using correct procedure codes for one-way trips",
      "Submit mileage-based or trip-based claims as appropriate",
      "Retain driver logs and vehicle maintenance records"
    ],
    tools: [
      "Mileage tracking app or log",
      "DODD billing portal",
      "Trip documentation forms",
      "GPS verification (if required by County)"
    ],
    doddPortalPath: "Provider Portal → Billing → Transportation Claims",
    tips: [
      "Each one-way trip is typically a separate billable unit",
      "Group trips should be documented individually per person",
      "Keep vehicle insurance and driver credentials current",
      "Some counties require pre-authorization for certain distances"
    ],
    commonMistakes: [
      "Billing round trips as single trips",
      "Missing destination documentation",
      "Billing for personal errands not in the ISP",
      "Using expired driver certifications"
    ]
  },
  {
    id: "day-services-billing",
    title: "Billing Adult Day Services",
    serviceType: "ADS",
    description: "Billing for vocational and day habilitation programs",
    steps: [
      "Verify individual's enrollment and ISP authorization",
      "Document attendance with sign-in/sign-out times",
      "Complete daily activity documentation per ISP goals",
      "Calculate billable units based on time in attendance",
      "Submit claims with attendance verification",
      "Track absences and their impact on monthly authorization"
    ],
    tools: [
      "Electronic attendance system",
      "Program documentation software",
      "DODD billing portal",
      "Goal tracking system"
    ],
    doddPortalPath: "Provider Portal → Billing → Day Services Claims",
    tips: [
      "Minimum attendance time requirements vary by service code",
      "Document ISP goal progress regularly",
      "Track and report any significant incidents",
      "Coordinate with residential providers on attendance"
    ],
    commonMistakes: [
      "Billing for partial days without meeting minimum requirements",
      "Lack of documentation linking services to ISP goals",
      "Not reporting absences that affect authorization",
      "Double-billing when individual is at medical appointments"
    ]
  },
  {
    id: "respite-billing",
    title: "Billing Respite Services",
    serviceType: "Respite",
    description: "How to bill for community and residential respite care",
    steps: [
      "Confirm respite is authorized in the ISP with available units",
      "Schedule respite with family/primary caregiver",
      "Complete EVV or attendance documentation",
      "Document services provided during respite period",
      "Bill hourly or daily based on service type",
      "Track remaining authorization for the year"
    ],
    tools: [
      "EVV system for community respite",
      "Respite scheduling calendar",
      "DODD billing portal",
      "Unit tracking spreadsheet"
    ],
    doddPortalPath: "Provider Portal → Billing → HCBS Claims → Respite",
    tips: [
      "Respite has annual limits - track usage carefully",
      "Communicate with SSA before units run out",
      "Residential respite requires licensed setting",
      "Document caregiver relief as primary purpose"
    ],
    commonMistakes: [
      "Exceeding annual respite limits",
      "Billing respite during routine service hours",
      "Missing caregiver authorization for respite",
      "Not documenting overnight for residential respite"
    ]
  }
];

const doddPortalSystems = [
  {
    name: "DODD Provider Portal",
    url: "https://ododd.ohio.gov/providers",
    description: "Main portal for provider certification, billing, and compliance",
    features: ["Claim submission", "Eligibility verification", "Provider profile management", "Training records"]
  },
  {
    name: "MITS (Medicaid IT System)",
    url: "https://ohiomits.com",
    description: "Ohio Medicaid claims processing and payment system",
    features: ["Medicaid claims", "Remittance advice", "Prior authorization", "Provider enrollment"]
  },
  {
    name: "EVV Aggregator Portal",
    url: "https://ohioevv.com",
    description: "Electronic Visit Verification central portal",
    features: ["Visit verification", "Exception management", "Compliance reporting", "Multi-vendor integration"]
  },
  {
    name: "Provider Certification System",
    url: "https://dodd.ohio.gov/providers",
    description: "Certification and compliance management",
    features: ["Certification renewal", "Background checks", "Training compliance", "Site inspection scheduling"]
  }
];

export function BillingHowToGuide() {
  const [expandedScenario, setExpandedScenario] = useState<string>("");

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            How to Bill for DODD Services
          </CardTitle>
          <CardDescription>
            Step-by-step scenarios, tools, and systems for successful billing
          </CardDescription>
        </CardHeader>
      </Card>

      {/* DODD Systems Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Laptop className="h-5 w-5 text-primary" />
            Essential DODD Billing Systems
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            {doddPortalSystems.map((system) => (
              <div key={system.name} className="p-4 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h4 className="font-semibold">{system.name}</h4>
                  <Button variant="ghost" size="icon" asChild className="h-8 w-8 shrink-0">
                    <a href={system.url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground mb-3">{system.description}</p>
                <div className="flex flex-wrap gap-1">
                  {system.features.map((feature, i) => (
                    <Badge key={i} variant="secondary" className="text-xs">
                      {feature}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Billing Scenarios */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Target className="h-5 w-5 text-primary" />
            Billing Scenarios by Service Type
          </CardTitle>
          <CardDescription>
            Real-world examples with step-by-step instructions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible value={expandedScenario} onValueChange={setExpandedScenario}>
            {billingScenarios.map((scenario) => (
              <AccordionItem key={scenario.id} value={scenario.id}>
                <AccordionTrigger className="hover:no-underline">
                  <div className="flex items-center gap-3 text-left">
                    <Badge className="bg-primary/10 text-primary border-primary/30">
                      {scenario.serviceType}
                    </Badge>
                    <span className="font-medium">{scenario.title}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="space-y-4 pt-4">
                  <p className="text-muted-foreground">{scenario.description}</p>

                  {/* Steps */}
                  <div className="p-4 rounded-lg bg-[hsl(var(--traffic-green))]/5 border border-[hsl(var(--traffic-green))]/20">
                    <h5 className="font-semibold flex items-center gap-2 mb-3">
                      <ClipboardList className="h-4 w-4 text-[hsl(var(--traffic-green))]" />
                      Step-by-Step Process
                    </h5>
                    <ol className="space-y-2">
                      {scenario.steps.map((step, i) => (
                        <li key={i} className="flex items-start gap-3 text-sm">
                          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[hsl(var(--traffic-green))]/20 text-[hsl(var(--traffic-green))] flex items-center justify-center text-xs font-bold">
                            {i + 1}
                          </span>
                          <span className="text-muted-foreground">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Tools & Portal */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-lg bg-muted/50">
                      <h5 className="font-semibold flex items-center gap-2 mb-2">
                        <Laptop className="h-4 w-4 text-primary" />
                        Tools Required
                      </h5>
                      <ul className="space-y-1">
                        {scenario.tools.map((tool, i) => (
                          <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                            <CheckCircle2 className="h-3 w-3 text-primary" />
                            {tool}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                      <h5 className="font-semibold flex items-center gap-2 mb-2">
                        <Globe className="h-4 w-4 text-primary" />
                        DODD Portal Path
                      </h5>
                      <p className="text-sm text-muted-foreground font-mono bg-background p-2 rounded">
                        {scenario.doddPortalPath}
                      </p>
                    </div>
                  </div>

                  {/* Tips & Mistakes */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-lg bg-blue-500/5 border border-blue-500/20">
                      <h5 className="font-semibold flex items-center gap-2 mb-2 text-blue-700">
                        <Lightbulb className="h-4 w-4" />
                        Pro Tips
                      </h5>
                      <ul className="space-y-1">
                        {scenario.tips.map((tip, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                            <span className="text-blue-500">→</span>
                            {tip}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-4 rounded-lg bg-amber-500/5 border border-amber-500/20">
                      <h5 className="font-semibold flex items-center gap-2 mb-2 text-amber-700">
                        <AlertTriangle className="h-4 w-4" />
                        Common Mistakes
                      </h5>
                      <ul className="space-y-1">
                        {scenario.commonMistakes.map((mistake, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                            <span className="text-amber-500">✗</span>
                            {mistake}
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

      {/* Quick Reference */}
      <Card className="bg-muted/50">
        <CardHeader>
          <CardTitle className="text-lg">Billing Quick Reference</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-background border">
              <Clock className="h-8 w-8 text-primary mb-2" />
              <h4 className="font-semibold mb-1">Timely Filing</h4>
              <p className="text-sm text-muted-foreground">
                Most DODD claims must be submitted within 365 days of service date
              </p>
            </div>
            <div className="p-4 rounded-lg bg-background border">
              <FileText className="h-8 w-8 text-primary mb-2" />
              <h4 className="font-semibold mb-1">Documentation Rule</h4>
              <p className="text-sm text-muted-foreground">
                If it wasn't documented, it didn't happen—and can't be billed
              </p>
            </div>
            <div className="p-4 rounded-lg bg-background border">
              <DollarSign className="h-8 w-8 text-primary mb-2" />
              <h4 className="font-semibold mb-1">ISP = Authorization</h4>
              <p className="text-sm text-muted-foreground">
                Never bill for services not explicitly authorized in the ISP
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
