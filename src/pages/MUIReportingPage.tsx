import { useState } from "react";
import { Layout } from "@/components/Layout";
import { SEOHead } from "@/components/SEOHead";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { 
  AlertTriangle, 
  Clock, 
  FileText, 
  CheckCircle2, 
  XCircle,
  Phone,
  Shield,
  Users,
  Building2,
  Heart,
  AlertCircle,
  BookOpen,
  ExternalLink,
  Download,
  Printer,
  Info
} from "lucide-react";
import { cn } from "@/lib/utils";

// MUI Categories per OAC 5123-17-02
const MUI_CATEGORIES = [
  {
    id: "death",
    name: "Death",
    description: "Death of an individual while receiving services",
    reportingDeadline: "Immediately, no later than 4 hours",
    investigationDays: 30,
    severity: "critical",
    icon: Heart,
    requirements: [
      "Immediate notification to county board",
      "Notify DODD within 4 hours",
      "Preserve evidence and scene",
      "Contact law enforcement if applicable"
    ]
  },
  {
    id: "exploitation",
    name: "Exploitation",
    description: "Unauthorized use of an individual's resources for profit or advantage",
    reportingDeadline: "Within 4 hours of discovery",
    investigationDays: 45,
    severity: "critical",
    icon: AlertTriangle,
    requirements: [
      "Document financial discrepancies",
      "Secure financial records",
      "Report to Adult Protective Services",
      "Notify law enforcement if theft involved"
    ]
  },
  {
    id: "misappropriation",
    name: "Misappropriation",
    description: "Depriving or defrauding an individual of possessions or assets",
    reportingDeadline: "Within 4 hours of discovery",
    investigationDays: 45,
    severity: "critical",
    icon: XCircle,
    requirements: [
      "Document missing items/funds",
      "Interview witnesses",
      "Review access logs",
      "Report to law enforcement"
    ]
  },
  {
    id: "neglect",
    name: "Neglect",
    description: "Failure to provide supervision, care, or services necessary to maintain health and safety",
    reportingDeadline: "Within 4 hours of discovery",
    investigationDays: 45,
    severity: "critical",
    icon: Users,
    requirements: [
      "Document immediate safety concerns",
      "Ensure individual's immediate safety",
      "Review care plans and staffing",
      "Interview staff on duty"
    ]
  },
  {
    id: "physical-abuse",
    name: "Physical Abuse",
    description: "Use of physical force that may result in injury, pain, or impairment",
    reportingDeadline: "Immediately, no later than 4 hours",
    investigationDays: 45,
    severity: "critical",
    icon: AlertCircle,
    requirements: [
      "Ensure immediate safety",
      "Document visible injuries",
      "Seek medical evaluation",
      "Remove alleged perpetrator from direct contact"
    ]
  },
  {
    id: "sexual-abuse",
    name: "Sexual Abuse",
    description: "Sexual conduct with an individual by deception, force, threat, or exploitation",
    reportingDeadline: "Immediately, no later than 4 hours",
    investigationDays: 45,
    severity: "critical",
    icon: Shield,
    requirements: [
      "Ensure immediate safety",
      "Do not have individual shower/bathe",
      "Contact law enforcement immediately",
      "Seek medical evaluation"
    ]
  },
  {
    id: "verbal-abuse",
    name: "Verbal Abuse",
    description: "Use of words to threaten, coerce, intimidate, or demean",
    reportingDeadline: "Within 4 hours of discovery",
    investigationDays: 30,
    severity: "high",
    icon: AlertTriangle,
    requirements: [
      "Document specific statements",
      "Interview witnesses",
      "Remove alleged perpetrator from direct contact",
      "Provide support to individual"
    ]
  },
  {
    id: "significant-injury",
    name: "Significant Injury",
    description: "Injury requiring emergency room visit or hospitalization",
    reportingDeadline: "Within 24 hours",
    investigationDays: 30,
    severity: "high",
    icon: Heart,
    requirements: [
      "Document injury details and circumstances",
      "Obtain medical records",
      "Review for possible abuse/neglect",
      "Implement preventive measures"
    ]
  },
  {
    id: "law-enforcement",
    name: "Law Enforcement",
    description: "Individual taken into custody or law enforcement investigation",
    reportingDeadline: "Within 3 business days",
    investigationDays: 30,
    severity: "medium",
    icon: Shield,
    requirements: [
      "Document circumstances",
      "Obtain police report",
      "Coordinate with legal counsel",
      "Review behavioral supports"
    ]
  },
  {
    id: "missing",
    name: "Missing Individual",
    description: "Individual's whereabouts unknown and circumstances are unusual",
    reportingDeadline: "Immediately upon discovery",
    investigationDays: 30,
    severity: "critical",
    icon: Users,
    requirements: [
      "Search immediate area",
      "Contact law enforcement immediately",
      "Notify guardians/family",
      "Document last known location and time"
    ]
  },
  {
    id: "rights-violation",
    name: "Rights Violation",
    description: "Significant violation of individual's rights",
    reportingDeadline: "Within 3 business days",
    investigationDays: 30,
    severity: "medium",
    icon: FileText,
    requirements: [
      "Document specific rights violated",
      "Review policies and procedures",
      "Interview all parties",
      "Develop remediation plan"
    ]
  },
  {
    id: "unapproved-behavior",
    name: "Unapproved Behavioral Support",
    description: "Use of restraint or intervention not in the approved plan",
    reportingDeadline: "Within 3 business days",
    investigationDays: 30,
    severity: "high",
    icon: AlertTriangle,
    requirements: [
      "Document intervention used",
      "Review approved behavior support plan",
      "Assess for injury or harm",
      "Retrain staff on approved methods"
    ]
  }
];

// Unusual Incidents (UI) - less severe, different reporting
const UI_CATEGORIES = [
  {
    id: "medication-error",
    name: "Medication Error",
    description: "Wrong medication, dose, time, or route that does not result in emergency care",
    reportingDeadline: "Within 5 business days",
    icon: AlertCircle
  },
  {
    id: "minor-injury",
    name: "Minor Injury",
    description: "Injury requiring first aid only",
    reportingDeadline: "Within 5 business days",
    icon: Heart
  },
  {
    id: "behavioral-incident",
    name: "Behavioral Incident",
    description: "Significant behavior that doesn't meet MUI criteria",
    reportingDeadline: "Within 5 business days",
    icon: Users
  },
  {
    id: "property-damage",
    name: "Property Damage",
    description: "Significant damage to property",
    reportingDeadline: "Within 5 business days",
    icon: Building2
  },
  {
    id: "peer-to-peer",
    name: "Peer-to-Peer Altercation",
    description: "Physical altercation between individuals that doesn't result in significant injury",
    reportingDeadline: "Within 5 business days",
    icon: Users
  }
];

// Investigation steps
const INVESTIGATION_STEPS = [
  {
    step: 1,
    title: "Immediate Response",
    timeframe: "0-4 hours",
    tasks: [
      "Ensure individual's immediate safety",
      "Preserve evidence and scene",
      "Notify appropriate parties (county board, DODD)",
      "Begin preliminary documentation",
      "Remove alleged perpetrator from direct contact if applicable"
    ]
  },
  {
    step: 2,
    title: "Initial Documentation",
    timeframe: "24-48 hours",
    tasks: [
      "Complete incident report form",
      "Gather witness statements",
      "Photograph any physical evidence",
      "Obtain medical records if applicable",
      "Document individual's account (if able)"
    ]
  },
  {
    step: 3,
    title: "Formal Investigation",
    timeframe: "Days 3-30",
    tasks: [
      "Conduct formal interviews with witnesses",
      "Review relevant policies and procedures",
      "Analyze staffing and supervision patterns",
      "Review individual's records and history",
      "Identify root causes and contributing factors"
    ]
  },
  {
    step: 4,
    title: "Analysis & Findings",
    timeframe: "Days 20-40",
    tasks: [
      "Compile all evidence and documentation",
      "Determine if allegations are substantiated",
      "Identify systemic issues if applicable",
      "Develop corrective action recommendations",
      "Prepare investigation summary report"
    ]
  },
  {
    step: 5,
    title: "Corrective Action",
    timeframe: "Days 30-60",
    tasks: [
      "Implement immediate corrective measures",
      "Develop long-term prevention strategies",
      "Provide staff training if needed",
      "Update policies and procedures",
      "Monitor for recurrence"
    ]
  },
  {
    step: 6,
    title: "Closure & Follow-up",
    timeframe: "Days 45-90",
    tasks: [
      "Complete final investigation report",
      "Submit to county board and DODD",
      "Conduct administrative closure meeting",
      "Schedule follow-up monitoring",
      "Document lessons learned"
    ]
  }
];

const QUICK_CONTACTS = [
  { name: "DODD MUI Hotline", phone: "1-866-313-6733", available: "24/7" },
  { name: "Adult Protective Services", phone: "1-855-644-6277", available: "24/7" },
  { name: "Ohio State Highway Patrol", phone: "614-466-2660", available: "24/7" },
  { name: "Local Law Enforcement", phone: "911", available: "Emergency" }
];

export default function MUIReportingPage() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-destructive/10 text-destructive border-destructive/30";
      case "high":
        return "bg-orange-500/10 text-orange-600 border-orange-500/30";
      case "medium":
        return "bg-yellow-500/10 text-yellow-600 border-yellow-500/30";
      default:
        return "bg-muted text-muted-foreground border-muted";
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case "critical":
        return <Badge variant="destructive">Critical - Immediate Reporting</Badge>;
      case "high":
        return <Badge className="bg-orange-500">High Priority</Badge>;
      case "medium":
        return <Badge variant="secondary">Standard Priority</Badge>;
      default:
        return <Badge variant="outline">Low Priority</Badge>;
    }
  };

  return (
    <Layout>
      <SEOHead
        title="MUI Reporting Guide | OAC 5123-17 Compliance"
        description="Comprehensive guide for Major Unusual Incident (MUI) and Unusual Incident (UI) reporting in Ohio DODD services. Categories, deadlines, and investigation procedures."
      />

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 rounded-xl bg-destructive/10">
              <AlertTriangle className="h-8 w-8 text-destructive" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">MUI/UI Reporting Guide</h1>
              <p className="text-muted-foreground">OAC 5123-17 Compliance Requirements</p>
            </div>
          </div>
          
          <Alert className="bg-destructive/5 border-destructive/30">
            <Phone className="h-4 w-4" />
            <AlertTitle>Emergency Reporting</AlertTitle>
            <AlertDescription className="flex flex-wrap gap-4 mt-2">
              {QUICK_CONTACTS.map((contact) => (
                <span key={contact.name} className="text-sm">
                  <strong>{contact.name}:</strong> {contact.phone} ({contact.available})
                </span>
              ))}
            </AlertDescription>
          </Alert>
        </div>

        <Tabs defaultValue="categories" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
            <TabsTrigger value="categories">MUI Categories</TabsTrigger>
            <TabsTrigger value="unusual">Unusual Incidents</TabsTrigger>
            <TabsTrigger value="investigation">Investigation Steps</TabsTrigger>
            <TabsTrigger value="resources">Resources</TabsTrigger>
          </TabsList>

          {/* MUI Categories Tab */}
          <TabsContent value="categories" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {MUI_CATEGORIES.map((category) => {
                const Icon = category.icon;
                return (
                  <Card 
                    key={category.id}
                    className={cn(
                      "cursor-pointer transition-all hover:shadow-lg",
                      selectedCategory === category.id && "ring-2 ring-primary"
                    )}
                    onClick={() => setSelectedCategory(
                      selectedCategory === category.id ? null : category.id
                    )}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <div className={cn(
                          "p-2 rounded-lg",
                          getSeverityColor(category.severity)
                        )}>
                          <Icon className="h-5 w-5" />
                        </div>
                        {getSeverityBadge(category.severity)}
                      </div>
                      <CardTitle className="text-lg mt-2">{category.name}</CardTitle>
                      <CardDescription>{category.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span><strong>Report:</strong> {category.reportingDeadline}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                          <span><strong>Investigation:</strong> {category.investigationDays} days</span>
                        </div>
                      </div>
                      
                      {selectedCategory === category.id && (
                        <div className="mt-4 pt-4 border-t space-y-2">
                          <h4 className="font-semibold text-sm">Required Actions:</h4>
                          <ul className="space-y-1">
                            {category.requirements.map((req, idx) => (
                              <li key={idx} className="flex items-start gap-2 text-sm">
                                <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                                {req}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* Unusual Incidents Tab */}
          <TabsContent value="unusual" className="space-y-6">
            <Alert>
              <Info className="h-4 w-4" />
              <AlertTitle>Unusual Incidents (UI)</AlertTitle>
              <AlertDescription>
                Unusual Incidents are less severe than MUIs but still require documentation and reporting.
                Standard reporting deadline is within 5 business days.
              </AlertDescription>
            </Alert>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {UI_CATEGORIES.map((category) => {
                const Icon = category.icon;
                return (
                  <Card key={category.id}>
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-muted">
                          <Icon className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{category.name}</CardTitle>
                          <CardDescription className="text-xs">
                            Report: {category.reportingDeadline}
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">{category.description}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <Card>
              <CardHeader>
                <CardTitle>UI vs MUI: Key Differences</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold text-destructive mb-2">Major Unusual Incident (MUI)</h4>
                    <ul className="space-y-1 text-sm">
                      <li>• Results in significant harm or risk of harm</li>
                      <li>• Requires immediate reporting (4-24 hours)</li>
                      <li>• Formal investigation required</li>
                      <li>• County board oversight</li>
                      <li>• DODD notification required</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-muted-foreground mb-2">Unusual Incident (UI)</h4>
                    <ul className="space-y-1 text-sm">
                      <li>• Minor incidents or near-misses</li>
                      <li>• Reported within 5 business days</li>
                      <li>• Internal review typically sufficient</li>
                      <li>• Provider-level tracking</li>
                      <li>• Used for trend analysis</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Investigation Steps Tab */}
          <TabsContent value="investigation" className="space-y-6">
            <div className="space-y-4">
              {INVESTIGATION_STEPS.map((step, idx) => (
                <Card key={step.step}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary text-primary-foreground font-bold">
                          {step.step}
                        </div>
                        <div>
                          <CardTitle className="text-lg">{step.title}</CardTitle>
                          <CardDescription>{step.timeframe}</CardDescription>
                        </div>
                      </div>
                      <Progress 
                        value={(step.step / INVESTIGATION_STEPS.length) * 100} 
                        className="w-24 h-2"
                      />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="grid md:grid-cols-2 gap-2">
                      {step.tasks.map((task, taskIdx) => (
                        <li key={taskIdx} className="flex items-start gap-2 text-sm">
                          <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                          {task}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Resources Tab */}
          <TabsContent value="resources" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5" />
                    Official Resources
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button variant="outline" className="w-full justify-start" asChild>
                    <a 
                      href="https://codes.ohio.gov/ohio-administrative-code/chapter-5123-17" 
                      target="_blank" 
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      OAC 5123-17 Full Text
                    </a>
                  </Button>
                  <Button variant="outline" className="w-full justify-start" asChild>
                    <a 
                      href="https://dodd.ohio.gov/wps/portal/gov/dodd/about-us/resources/mui-registry" 
                      target="_blank" 
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      DODD MUI Registry
                    </a>
                  </Button>
                  <Button variant="outline" className="w-full justify-start" asChild>
                    <a 
                      href="https://dodd.ohio.gov/wps/portal/gov/dodd/forms-and-rules/forms" 
                      target="_blank" 
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      DODD Forms Library
                    </a>
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Download className="h-5 w-5" />
                    Quick Reference
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="p-4 rounded-lg bg-muted/50 space-y-2">
                    <h4 className="font-semibold">Reporting Timeline Summary</h4>
                    <div className="text-sm space-y-1">
                      <p><strong className="text-destructive">Immediate/4 hrs:</strong> Death, Abuse, Missing</p>
                      <p><strong className="text-orange-600">24 hours:</strong> Significant Injury</p>
                      <p><strong className="text-yellow-600">3 business days:</strong> Rights Violation, Law Enforcement</p>
                      <p><strong className="text-muted-foreground">5 business days:</strong> Unusual Incidents</p>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full" onClick={() => window.print()}>
                    <Printer className="h-4 w-4 mr-2" />
                    Print This Guide
                  </Button>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Training Requirements</CardTitle>
                <CardDescription>
                  All staff must complete MUI/UI training within 90 days of hire and annually thereafter
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-lg border">
                    <h4 className="font-semibold mb-2">Initial Training</h4>
                    <p className="text-sm text-muted-foreground">
                      Within 90 days of hire - covers recognition, reporting, and documentation
                    </p>
                  </div>
                  <div className="p-4 rounded-lg border">
                    <h4 className="font-semibold mb-2">Annual Refresher</h4>
                    <p className="text-sm text-muted-foreground">
                      Required yearly - updates on rule changes and case studies
                    </p>
                  </div>
                  <div className="p-4 rounded-lg border">
                    <h4 className="font-semibold mb-2">Investigator Training</h4>
                    <p className="text-sm text-muted-foreground">
                      Specialized training for designated MUI investigators
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
