import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  GraduationCap, CheckCircle2, FileText, DollarSign, 
  Shield, Clock, AlertTriangle, ExternalLink, Phone,
  Building2, Users, ClipboardList, Stethoscope, Home,
  CreditCard, Activity, Award
} from "lucide-react";
import { TextToSpeech } from "@/components/TextToSpeech";

const ENROLLMENT_STEPS = [
  {
    id: "npi",
    title: "Obtain NPI Number",
    description: "Register with NPPES to get your National Provider Identifier",
    details: [
      "Visit nppes.cms.hhs.gov to register",
      "Choose Type 1 (individual) or Type 2 (organization)",
      "Processing takes 1-2 business days",
      "Keep your NPI number—required for all MCO enrollments"
    ],
    estimatedTime: "1-2 days",
    required: true
  },
  {
    id: "taxonomy",
    title: "Select Taxonomy Codes",
    description: "Choose appropriate provider taxonomy codes for your services",
    details: [
      "251E00000X - Home Health (general)",
      "251G00000X - Home Health Aide Services",
      "251K00000X - Home Infusion",
      "163W00000X - Registered Nurse",
      "163WH0200X - Home Health Nursing",
      "Add all applicable codes to your NPI profile"
    ],
    estimatedTime: "Same day",
    required: true
  },
  {
    id: "odh-license",
    title: "ODH Licensure (Home Health Agency)",
    description: "Apply for Ohio Department of Health Home Health Agency license",
    details: [
      "Complete ODH application form HEA 0411",
      "Submit policy and procedure manual",
      "Pass initial ODH survey inspection",
      "Pay licensure fee ($500-$1,000)",
      "License valid for 2 years"
    ],
    estimatedTime: "3-6 months",
    required: true
  },
  {
    id: "buckeye-enrollment",
    title: "Buckeye Provider Enrollment",
    description: "Submit credentialing application to Buckeye Health Plan",
    details: [
      "Visit buckeyehealthplan.com/providers",
      "Complete Provider Enrollment Application",
      "Submit W-9, liability insurance certificate",
      "Provide copy of ODH license",
      "Include NPI and taxonomy codes",
      "Allow 30-60 days for credentialing"
    ],
    estimatedTime: "30-60 days",
    required: true
  },
  {
    id: "caqh",
    title: "CAQH ProView Registration",
    description: "Create and maintain CAQH profile for streamlined credentialing",
    details: [
      "Register at proview.caqh.org",
      "Upload all licensure documents",
      "Complete practice information",
      "Authorize Buckeye to access your profile",
      "Re-attest quarterly to keep profile current"
    ],
    estimatedTime: "1-2 weeks",
    required: true
  },
  {
    id: "evv-setup",
    title: "EVV System Setup",
    description: "Implement Electronic Visit Verification for HCBS claims",
    details: [
      "Choose EVV vendor (Sandata, HHAeXchange, etc.)",
      "Register with Ohio's EVV aggregator",
      "Train staff on clock-in/clock-out procedures",
      "Test EVV integration before live billing",
      "EVV required for all personal care services"
    ],
    estimatedTime: "2-4 weeks",
    required: true
  },
  {
    id: "availity",
    title: "Availity Registration",
    description: "Set up Availity account for claims submission and eligibility checks",
    details: [
      "Register at availity.com (free)",
      "Add Buckeye Health Plan as a payer",
      "Set up electronic remittance advice (ERA)",
      "Configure eligibility verification",
      "Train billing staff on the portal"
    ],
    estimatedTime: "1 week",
    required: false
  }
];

const SERVICE_CODES = [
  {
    code: "T1019",
    description: "Personal Care Services",
    rate: "$16.50 - $22.00/hr",
    unit: "15 minutes",
    requirements: "Trained aide, EVV required",
    authRequired: true
  },
  {
    code: "T1021",
    description: "Home Health Aide Visit",
    rate: "$18.00 - $25.00/visit",
    unit: "Per visit",
    requirements: "Certified HHA, RN supervision",
    authRequired: true
  },
  {
    code: "S5125",
    description: "Attendant Care (non-medical)",
    rate: "$14.00 - $18.00/hr",
    unit: "15 minutes",
    requirements: "Background check, training",
    authRequired: true
  },
  {
    code: "S5130",
    description: "Homemaker Services",
    rate: "$12.00 - $16.00/hr",
    unit: "15 minutes",
    requirements: "Training required, EVV",
    authRequired: true
  },
  {
    code: "G0299",
    description: "Skilled Nursing (RN)",
    rate: "$45.00 - $75.00/visit",
    unit: "Per visit",
    requirements: "Licensed RN, physician order",
    authRequired: true
  },
  {
    code: "G0300",
    description: "Skilled Nursing (LPN)",
    rate: "$35.00 - $55.00/visit",
    unit: "Per visit",
    requirements: "Licensed LPN, RN supervision",
    authRequired: true
  },
  {
    code: "97110",
    description: "Physical Therapy",
    rate: "$55.00 - $85.00/unit",
    unit: "15 minutes",
    requirements: "Licensed PT, physician order",
    authRequired: true
  },
  {
    code: "97530",
    description: "Occupational Therapy",
    rate: "$55.00 - $85.00/unit",
    unit: "15 minutes",
    requirements: "Licensed OT, physician order",
    authRequired: true
  },
  {
    code: "T2025",
    description: "Waiver Services (non-specified)",
    rate: "$18.00 - $24.00/hr",
    unit: "15 minutes",
    requirements: "Per service agreement",
    authRequired: true
  }
];

const COMPLIANCE_REQUIREMENTS = [
  {
    category: "Documentation Standards",
    icon: FileText,
    items: [
      "Plan of Care (POC) signed by physician within 60 days",
      "Service notes for each visit within 24-48 hours",
      "Progress notes with measurable outcomes",
      "Medication administration records (MAR) if applicable",
      "Incident reports within 24 hours of occurrence"
    ]
  },
  {
    category: "EVV Compliance",
    icon: Activity,
    items: [
      "GPS verification at service location",
      "Clock-in/clock-out for every visit",
      "Real-time data transmission to aggregator",
      "Maintain 95%+ EVV compliance rate",
      "Correct EVV exceptions within 7 days"
    ]
  },
  {
    category: "Staff Requirements",
    icon: Users,
    items: [
      "BCI/FBI background checks (renewed per policy)",
      "CPR/First Aid certification",
      "Annual competency evaluations",
      "Service-specific training documentation",
      "RN supervision for aides (per state requirements)"
    ]
  },
  {
    category: "Quality Standards",
    icon: Shield,
    items: [
      "HEDIS quality measures compliance",
      "Member satisfaction surveys",
      "Complaint resolution within 30 days",
      "Corrective action plans when needed",
      "Annual quality improvement reports"
    ]
  },
  {
    category: "Billing Requirements",
    icon: CreditCard,
    items: [
      "Submit claims within 90 days of service",
      "Include prior authorization numbers",
      "Verify member eligibility before service",
      "Maintain clean claim rate above 95%",
      "Appeal denied claims within 60 days"
    ]
  }
];

const TTS_SCRIPT = `Welcome to the Buckeye Health Plan HCBS Provider Training module. This comprehensive guide covers everything you need to know to become a credentialed Buckeye provider and successfully bill for Home and Community-Based Services.

Let's start with Provider Enrollment. First, you'll need a National Provider Identifier, or NPI number. Register at NPPES dot CMS dot gov. Choose Type 1 for individuals or Type 2 for organizations. This typically takes 1 to 2 business days.

Next, select your taxonomy codes. Common codes include 251E for Home Health, 251G for Home Health Aide Services, and 163W for Registered Nursing. Add all applicable codes to your NPI profile.

If you're starting a Home Health Agency, you'll need ODH licensure. Apply using form HEA 0411, submit your policy manual, and pass an initial survey. This process takes 3 to 6 months.

For Buckeye enrollment specifically, visit their provider portal and complete the credentialing application. Submit your W-9, liability insurance, and ODH license. Allow 30 to 60 days for processing.

Now let's review HCBS Service Codes. T1019 is for Personal Care Services at around 16 to 22 dollars per hour. T1021 covers Home Health Aide visits. S5125 is Attendant Care, and S5130 is Homemaker Services. Skilled nursing uses G0299 for RN visits and G0300 for LPN visits.

All personal care services require Electronic Visit Verification, or EVV. Staff must clock in and out using GPS-verified devices at the service location. Maintain a 95 percent or higher compliance rate.

For compliance, remember key documentation requirements: Plan of Care signed within 60 days, service notes within 24 to 48 hours, and incident reports within 24 hours. Staff need background checks, CPR certification, and annual competency evaluations.

Submit claims within 90 days, include prior authorization numbers, and maintain a clean claim rate above 95 percent. Use Availity for eligibility verification and electronic claims submission.

This training prepares you for successful HCBS service delivery with Buckeye Health Plan. Complete each enrollment step, understand the billing codes, and maintain compliance standards for long-term success.`;

export function BuckeyeHCBSTraining() {
  const [completedSteps, setCompletedSteps] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState("enrollment");

  const toggleStep = (stepId: string) => {
    setCompletedSteps(prev => {
      const next = new Set(prev);
      if (next.has(stepId)) {
        next.delete(stepId);
      } else {
        next.add(stepId);
      }
      return next;
    });
  };

  const progressPercentage = (completedSteps.size / ENROLLMENT_STEPS.length) * 100;

  return (
    <Card className="border-orange-500/30 bg-gradient-to-br from-orange-500/5 to-amber-500/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <GraduationCap className="h-5 w-5 text-orange-600" />
          Buckeye Health Plan HCBS Provider Training
          <Badge className="bg-orange-500 ml-2">Required</Badge>
        </CardTitle>
        <CardDescription>
          Complete training for Agency Providers and Home Health agencies to deliver HCBS services
        </CardDescription>
        <div className="mt-4 flex items-center gap-2">
          <TextToSpeech text={TTS_SCRIPT} />
          <span className="text-sm text-muted-foreground">Listen to Training Overview</span>
        </div>
      </CardHeader>
      <CardContent>
        {/* Progress Tracker */}
        <div className="mb-6 p-4 border rounded-lg bg-card">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Enrollment Progress</span>
            <span className="text-sm text-muted-foreground">
              {completedSteps.size} of {ENROLLMENT_STEPS.length} steps
            </span>
          </div>
          <Progress value={progressPercentage} className="h-2" />
          {progressPercentage === 100 && (
            <div className="mt-2 flex items-center gap-2 text-green-600">
              <CheckCircle2 className="h-4 w-4" />
              <span className="text-sm font-medium">All enrollment steps completed!</span>
            </div>
          )}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid grid-cols-3 w-full">
            <TabsTrigger value="enrollment" className="text-xs sm:text-sm">
              <ClipboardList className="h-4 w-4 mr-1 hidden sm:inline" />
              Enrollment
            </TabsTrigger>
            <TabsTrigger value="billing" className="text-xs sm:text-sm">
              <DollarSign className="h-4 w-4 mr-1 hidden sm:inline" />
              Service Codes
            </TabsTrigger>
            <TabsTrigger value="compliance" className="text-xs sm:text-sm">
              <Shield className="h-4 w-4 mr-1 hidden sm:inline" />
              Compliance
            </TabsTrigger>
          </TabsList>

          {/* Enrollment Steps Tab */}
          <TabsContent value="enrollment" className="space-y-4">
            <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3 mb-4">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-amber-800 dark:text-amber-400">
                    Complete These Steps in Order
                  </p>
                  <p className="text-amber-700 dark:text-amber-300">
                    Buckeye credentialing requires NPI, ODH license (for HHA), and CAQH profile. 
                    Allow 30-60 days total for enrollment approval.
                  </p>
                </div>
              </div>
            </div>

            <Accordion type="multiple" className="space-y-2">
              {ENROLLMENT_STEPS.map((step, index) => (
                <AccordionItem 
                  key={step.id} 
                  value={step.id}
                  className={`border rounded-lg ${
                    completedSteps.has(step.id) 
                      ? "border-green-500/50 bg-green-500/5" 
                      : "border-muted"
                  }`}
                >
                  <AccordionTrigger className="px-4 hover:no-underline">
                    <div className="flex items-center gap-3 text-left">
                      <div 
                        className="flex items-center"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleStep(step.id);
                        }}
                      >
                        <Checkbox 
                          checked={completedSteps.has(step.id)}
                          className="h-5 w-5"
                        />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">
                            Step {index + 1}: {step.title}
                          </span>
                          {step.required && (
                            <Badge variant="outline" className="text-xs">Required</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{step.description}</p>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pb-4">
                    <div className="ml-8 space-y-3">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        Estimated time: {step.estimatedTime}
                      </div>
                      <ul className="space-y-1">
                        {step.details.map((detail, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm">
                            <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                            {detail}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>

            {/* Quick Links */}
            <div className="grid grid-cols-2 gap-3 mt-4">
              <Button variant="outline" size="sm" asChild>
                <a href="https://nppes.cms.hhs.gov" target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  NPPES Registry
                </a>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <a href="https://www.buckeyehealthplan.com/providers.html" target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Buckeye Portal
                </a>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <a href="https://proview.caqh.org" target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  CAQH ProView
                </a>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <a href="https://www.availity.com" target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Availity
                </a>
              </Button>
            </div>
          </TabsContent>

          {/* Service Codes Tab */}
          <TabsContent value="billing" className="space-y-4">
            <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 mb-4">
              <div className="flex items-start gap-2">
                <DollarSign className="h-5 w-5 text-blue-600 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-blue-800 dark:text-blue-400">
                    HCBS Service Codes & Rates
                  </p>
                  <p className="text-blue-700 dark:text-blue-300">
                    Rates are approximate and subject to your negotiated contract. 
                    Always verify current rates in your provider agreement.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {SERVICE_CODES.map((service) => (
                <div 
                  key={service.code}
                  className="border rounded-lg p-4 bg-card hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="font-mono">
                          {service.code}
                        </Badge>
                        <span className="font-medium text-sm">{service.description}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {service.requirements}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600">{service.rate}</p>
                      <p className="text-xs text-muted-foreground">per {service.unit}</p>
                    </div>
                  </div>
                  {service.authRequired && (
                    <Badge variant="outline" className="mt-2 text-xs">
                      Prior Auth Required
                    </Badge>
                  )}
                </div>
              ))}
            </div>

            {/* Billing Tips */}
            <div className="border rounded-lg p-4 bg-gradient-to-r from-primary/5 to-primary/10 mt-4">
              <h4 className="font-medium flex items-center gap-2 mb-3">
                <Award className="h-5 w-5 text-primary" />
                Billing Best Practices
              </h4>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                  Submit claims within 7 days for fastest payment (14-21 day turnaround)
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                  Verify eligibility daily—member plans change frequently
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                  Include authorization numbers on ALL claims
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                  Use Availity for electronic submission—avoid paper claims
                </li>
              </ul>
            </div>
          </TabsContent>

          {/* Compliance Tab */}
          <TabsContent value="compliance" className="space-y-4">
            {COMPLIANCE_REQUIREMENTS.map((category) => (
              <div 
                key={category.category}
                className="border rounded-lg p-4 bg-card"
              >
                <h4 className="font-medium flex items-center gap-2 mb-3">
                  <category.icon className="h-5 w-5 text-primary" />
                  {category.category}
                </h4>
                <ul className="space-y-2">
                  {category.items.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            {/* Contact Info */}
            <div className="border rounded-lg p-4 bg-orange-500/10 border-orange-500/30">
              <h4 className="font-medium flex items-center gap-2 mb-3">
                <Phone className="h-5 w-5 text-orange-600" />
                Buckeye Provider Support
              </h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Provider Services</p>
                  <p className="font-medium">1-866-246-4358</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Claims Inquiries</p>
                  <p className="font-medium">1-866-246-4358 opt 3</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Prior Authorization</p>
                  <p className="font-medium">1-866-246-4358 opt 2</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Provider Portal</p>
                  <a 
                    href="https://www.buckeyehealthplan.com/providers.html" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="font-medium text-primary hover:underline"
                  >
                    buckeyehealthplan.com
                  </a>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
