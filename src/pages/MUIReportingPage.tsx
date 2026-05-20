import { useState } from "react";
import { Layout } from "@/components/Layout";
import { SEOHead } from "@/components/SEOHead";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { MUIPocketCard } from "@/components/MUIPocketCard";
import { useDemo } from "@/contexts/DemoContext";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { demoMUIIncidents } from "@/data/demoComplianceData";
import { MUIIncidentLog } from "@/components/mui/MUIIncidentLog";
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
  Info,
  FlaskConical,
  RefreshCw,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  X

} from "lucide-react";
import { cn } from "@/lib/utils";
import { DemoDataBadge } from "@/components/DemoDataBadge";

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
    ],
    examples: [
      "Individual passes away unexpectedly during personal care services - staff immediately calls 911 and notifies supervisor within 30 minutes",
      "Individual with complex medical needs dies at home; provider documents all medications, last vitals, and care provided in preceding 24 hours",
      "Death occurs during a community outing; staff preserves scene for law enforcement and contacts guardian within 1 hour"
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
    ],
    examples: [
      "Staff member discovers another employee has been using individual's debit card for personal purchases totaling $500 over 3 months",
      "Family member reports individual's Social Security check is being redirected to an unknown account",
      "Individual complains that 'someone is taking my birthday money' - investigation reveals caregiver has been collecting cash gifts"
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
    ],
    examples: [
      "Individual's new tablet goes missing after a specific staff member's shift; tablet is later found at a pawn shop",
      "$200 in cash withdrawn from individual's account with no receipt or documentation of purchase",
      "Individual's jewelry collection, kept in a locked drawer, is missing multiple items after staff cleaned the room"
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
    ],
    examples: [
      "Individual with diabetes is found unresponsive due to missed insulin administration for 2 consecutive days",
      "Individual who requires 2-person assist for transfers is found on floor with bruising after being left alone in wheelchair",
      "Stage 3 pressure ulcer develops because required repositioning every 2 hours was not being documented or performed"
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
    ],
    examples: [
      "Staff member grabs individual forcefully by the arm during a behavioral episode, leaving visible bruising",
      "Individual reports being slapped by caregiver; red mark visible on cheek consistent with account",
      "Video footage shows staff pushing individual down into chair aggressively after verbal altercation"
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
    ],
    examples: [
      "Individual discloses that night shift staff 'touches me when I'm in bed' - immediate law enforcement notification",
      "Staff member witnesses inappropriate touching between staff and individual during personal care",
      "Individual's behavior changes dramatically (fearfulness, regression) around specific staff member; investigation reveals allegations of sexual contact"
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
    ],
    examples: [
      "Staff member yells at individual 'You're so stupid, I'm sick of cleaning up after you!' during meal time",
      "Individual reports staff threatened: 'If you don't stop that, I'll make sure you don't go on the field trip'",
      "Another staff member overhears colleague calling individual derogatory names and making fun of their disability"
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
    ],
    examples: [
      "Individual falls from wheelchair and fractures hip, requiring surgery and hospitalization",
      "Individual sustains head injury during behavioral episode, requires CT scan and overnight observation",
      "Severe allergic reaction to food requires epinephrine administration and ER visit"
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
    ],
    examples: [
      "Individual arrested for shoplifting at local store; police take individual into custody",
      "Individual involved in altercation at community event; witness files police report",
      "Law enforcement called to group home due to individual's aggressive behavior toward neighbors"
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
    ],
    examples: [
      "Individual with dementia and DD walks away from day program; staff realizes 30 minutes later that individual is not in building",
      "Individual does not return from community outing at expected time; phone goes straight to voicemail",
      "Night staff discovers individual's bed empty at 2am; exterior door found unlocked"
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
    ],
    examples: [
      "Individual's mail is being opened and read by staff without authorization or documented restriction",
      "Individual is prohibited from having visitors despite no behavior support plan or HRC-approved restriction",
      "Individual's phone is confiscated as punishment for behavior, with no approved behavior support plan authorizing this"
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
    ],
    examples: [
      "Staff holds individual's arms down during tantrum; individual has no approved physical intervention in BSP",
      "Individual is sent to room and door is blocked for 20 minutes; seclusion is not approved in their plan",
      "Staff restricts individual's access to preferred items as consequence; restriction not documented in approved plan"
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
    icon: AlertCircle,
    examples: [
      "Individual given morning medication at lunchtime due to staff oversight; no adverse effects",
      "Wrong dosage (100mg instead of 50mg) of non-critical vitamin administered; physician notified",
      "Medication given to wrong individual; immediately discovered, both individuals monitored, no adverse effects"
    ]
  },
  {
    id: "minor-injury",
    name: "Minor Injury",
    description: "Injury requiring first aid only",
    reportingDeadline: "Within 5 business days",
    icon: Heart,
    examples: [
      "Individual scrapes knee during outdoor activity; cleaned, bandaged, and documented",
      "Small cut on finger while cooking; first aid applied, no stitches needed",
      "Bruise appears on shin of unknown origin; documented and monitored"
    ]
  },
  {
    id: "behavioral-incident",
    name: "Behavioral Incident",
    description: "Significant behavior that doesn't meet MUI criteria",
    reportingDeadline: "Within 5 business days",
    icon: Users,
    examples: [
      "Individual has verbal outburst and throws food tray; no injury to self or others",
      "Individual attempts to leave day program without permission; redirected by staff successfully",
      "Aggressive verbal threats made by individual during transition; de-escalation successful"
    ]
  },
  {
    id: "property-damage",
    name: "Property Damage",
    description: "Significant damage to property",
    reportingDeadline: "Within 5 business days",
    icon: Building2,
    examples: [
      "Individual punches hole in bedroom wall during behavioral episode",
      "Television broken when individual throws remote control at screen",
      "Window cracked when individual slams door repeatedly during escalation"
    ]
  },
  {
    id: "peer-to-peer",
    name: "Peer-to-Peer Altercation",
    description: "Physical altercation between individuals that doesn't result in significant injury",
    reportingDeadline: "Within 5 business days",
    icon: Users,
    examples: [
      "Two individuals push each other during argument over TV channel; separated by staff, no injuries",
      "Individual grabs another's arm during disagreement; minor redness, no bruising or medical care needed",
      "Brief hair-pulling incident between roommates; both individuals calmed and counseled"
    ]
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
  const [annualCoreOpen, setAnnualCoreOpen] = useState(false);
  const { isDemoMode, enableDemoMode, disableDemoMode } = useDemo();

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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 sm:p-3 rounded-xl bg-destructive/10 flex-shrink-0">
                <AlertTriangle className="h-6 w-6 sm:h-8 sm:w-8 text-destructive" />
              </div>
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">MUI/UI Reporting</h1>
                <p className="text-xs sm:text-sm text-foreground">OAC 5123-17 Compliance</p>
              </div>
            </div>
            
            {/* Pocket Card & Demo Mode Toggle */}
            <div className="flex items-center gap-2 flex-wrap">
              <Button asChild variant="default" size="sm">
                <a href="/county-board-annual-report">
                  <Building2 className="h-4 w-4 mr-2" />
                  Annual Report
                </a>
              </Button>
              <MUIPocketCard />
              <div className={cn(
                "p-2 sm:p-3 rounded-lg border flex items-center gap-2",
                isDemoMode ? 'bg-gold/10 border-gold/30' : 'bg-muted/30 border-border'
              )}>
                <FlaskConical className={cn("h-4 w-4 flex-shrink-0", isDemoMode ? 'text-gold' : 'text-muted-foreground')} />
                <span className="text-xs text-muted-foreground hidden sm:inline">Demo</span>
                <Switch 
                  checked={isDemoMode} 
                  onCheckedChange={(enabled) => enabled ? enableDemoMode() : disableDemoMode()}
                  className="data-[state=checked]:bg-gold"
                />
              </div>
            </div>
          </div>

          {/* Demo Mode Activation Tip */}
          <DemoModeActivationTip
            description="sample MUI incidents and reporting scenarios"
            className="mb-6"
          />

          {/* Demo Mode Banner */}
          {isDemoMode && (
            <Card className="mb-4 bg-gradient-to-r from-gold/10 to-amber-500/10 border-gold/30">
              <CardContent className="py-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <FlaskConical className="h-4 w-4 text-gold flex-shrink-0" />
                    <span className="text-sm text-gold font-medium">
                      <span className="sm:hidden">Demo: {demoMUIIncidents.length} incidents</span>
                      <span className="hidden sm:inline">Demo Mode - {demoMUIIncidents.length} sample incident reports loaded</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
                      <RefreshCw className="h-3 w-3 sm:mr-1" />
                      <span className="hidden sm:inline">Refresh</span>
                    </Button>
                    <Button variant="outline" size="sm" onClick={disableDemoMode}>
                      <X className="h-3 w-3 sm:mr-1" />
                      <span className="hidden sm:inline">Exit</span>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
          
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

        {/* Demo Incident Reports */}
        {isDemoMode && (
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  <CardTitle className="text-lg">Sample Incident Reports</CardTitle>
                </div>
                <Badge variant="outline" className="bg-gold/10 text-gold border-gold/30">
                  {demoMUIIncidents.length} Demo Reports
                </Badge>
              </div>
              <CardDescription>
                These sample incidents demonstrate how reports appear in your incident tracking system
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {demoMUIIncidents.map((incident) => {
                  const categoryInfo = MUI_CATEGORIES.find(c => c.id === incident.category) || 
                                       UI_CATEGORIES.find(c => c.id === incident.category);
                  const Icon = categoryInfo?.icon || AlertTriangle;
                  
                  return (
                    <div 
                      key={incident.id}
                      className="p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
      <DemoDataBadge className="mb-4" />
                      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                        <div className={cn(
                          "p-2 rounded-lg flex-shrink-0",
                          incident.status === "closed" 
                            ? "bg-green-500/10 text-green-600" 
                            : incident.status === "under_investigation"
                            ? "bg-orange-500/10 text-orange-600"
                            : "bg-yellow-500/10 text-yellow-600"
                        )}>
                          <Icon className="h-5 w-5" />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                            <h4 className="font-semibold">{incident.title}</h4>
                            <div className="flex flex-wrap gap-2">
                              <Badge variant={
                                incident.status === "closed" ? "default" :
                                incident.status === "under_investigation" ? "secondary" : "outline"
                              } className={cn(
                                incident.status === "closed" && "bg-green-500",
                                incident.status === "under_investigation" && "bg-orange-500"
                              )}>
                                {incident.status === "closed" ? "Closed" :
                                 incident.status === "under_investigation" ? "Under Investigation" : "Pending Review"}
                              </Badge>
                              <Badge variant="outline" className="capitalize">
                                {incident.category.replace(/_/g, " ")}
                              </Badge>
                            </div>
                          </div>
                          
                          <p className="text-sm text-foreground mb-3">{incident.summary}</p>
                          
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              <span>{incident.date}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              <span>{incident.individual}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <FileText className="h-3 w-3" />
                              <span>{incident.reportedBy}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <CheckCircle2 className="h-3 w-3 text-green-500" />
                              <span className="text-green-600">{incident.reportingDeadline}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="log" className="space-y-6">
          <TabsList className="h-auto flex flex-wrap sm:inline-flex sm:flex-nowrap w-full sm:w-auto gap-1 p-1">
            <TabsTrigger value="log" className="flex-1 sm:flex-none text-xs sm:text-sm px-2 sm:px-3">
              <span className="sm:hidden">Log</span>
              <span className="hidden sm:inline">Incident Log</span>
            </TabsTrigger>
            <TabsTrigger value="categories" className="flex-1 sm:flex-none text-xs sm:text-sm px-2 sm:px-3">
              <span className="sm:hidden">MUI</span>
              <span className="hidden sm:inline">MUI Categories</span>
            </TabsTrigger>
            <TabsTrigger value="unusual" className="flex-1 sm:flex-none text-xs sm:text-sm px-2 sm:px-3">
              <span className="sm:hidden">Unusual</span>
              <span className="hidden sm:inline">Unusual Incidents</span>
            </TabsTrigger>
            <TabsTrigger value="investigation" className="flex-1 sm:flex-none text-xs sm:text-sm px-2 sm:px-3">
              <span className="sm:hidden">Steps</span>
              <span className="hidden sm:inline">Investigation Steps</span>
            </TabsTrigger>
            <TabsTrigger value="annual" className="flex-1 sm:flex-none text-xs sm:text-sm px-2 sm:px-3">
              <span className="sm:hidden">Annual</span>
              <span className="hidden sm:inline">Annual Analysis</span>
            </TabsTrigger>
            <TabsTrigger value="resources" className="flex-1 sm:flex-none text-xs sm:text-sm px-2 sm:px-3">
              Resources
            </TabsTrigger>
          </TabsList>

          {/* Incident Log Tab */}
          <TabsContent value="log" className="space-y-6">
            <MUIIncidentLog />
          </TabsContent>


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
                        <div className="mt-4 pt-4 border-t space-y-4">
                          <div>
                            <h4 className="font-semibold text-sm">Required Actions:</h4>
                            <ul className="space-y-1 mt-2">
                              {category.requirements.map((req, idx) => (
                                <li key={idx} className="flex items-start gap-2 text-sm">
                                  <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                                  {req}
                                </li>
                              ))}
                            </ul>
                          </div>
                          
                          {category.examples && category.examples.length > 0 && (
                            <div className="bg-muted/50 rounded-lg p-3">
                              <h4 className="font-semibold text-sm flex items-center gap-2 mb-2">
                                <BookOpen className="h-4 w-4 text-primary" />
                                Real-World Examples:
                              </h4>
                              <ul className="space-y-2">
                                {category.examples.map((example, idx) => (
                                  <li key={idx} className="text-xs text-muted-foreground pl-4 border-l-2 border-primary/30">
                                    {example}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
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
                    <CardContent className="space-y-3">
                      <p className="text-sm text-foreground">{category.description}</p>
                      
                      {category.examples && category.examples.length > 0 && (
                        <Accordion type="single" collapsible className="w-full">
                          <AccordionItem value="examples" className="border-none">
                            <AccordionTrigger className="py-2 text-xs text-primary hover:no-underline">
                              <span className="flex items-center gap-1">
                                <BookOpen className="h-3 w-3" />
                                View Examples
                              </span>
                            </AccordionTrigger>
                            <AccordionContent>
                              <ul className="space-y-2 pt-2">
                                {category.examples.map((example, idx) => (
                                  <li key={idx} className="text-xs text-muted-foreground pl-3 border-l-2 border-muted-foreground/30">
                                    {example}
                                  </li>
                                ))}
                              </ul>
                            </AccordionContent>
                          </AccordionItem>
                        </Accordion>
                      )}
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

          {/* Annual Analysis Tab */}
          <TabsContent value="annual" className="space-y-6">
            <Alert>
              <TrendingUp className="h-4 w-4" />
              <AlertTitle>Annual MUI/UI Analysis — OAC 5123-17-02(K)</AlertTitle>
              <AlertDescription>
                Every certified provider must complete a written annual analysis of all MUIs and UIs by <strong>January 31</strong> for the prior calendar year. The analysis must identify trends, patterns, and prevention strategies, be reviewed by leadership, and be available for DODD review for at least 7 years.
              </AlertDescription>
            </Alert>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Why this matters</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-2">
                <p>OAC 5123-17-02 requires every agency providing waiver services to complete an annual analysis of MUIs and UIs. The report helps your agency spot trends and patterns and adjust policies, procedures, and staff training to prevent future occurrences.</p>
                <p>Failing to complete the analysis — or to act on its findings — can lead to citations during a DODD compliance review and put your certification at risk. More importantly, a thorough analysis improves the safety and well-being of the individuals you serve.</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <button
                  type="button"
                  onClick={() => setAnnualCoreOpen((v) => !v)}
                  aria-expanded={annualCoreOpen}
                  className="flex w-full items-start justify-between gap-3 text-left"
                >
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-primary" />
                      Four core sections of the annual report
                    </CardTitle>
                    <CardDescription className="mt-1">
                      Required content per OAC 5123-17-02 and DODD MUI/UI reporting guidance. Tap to {annualCoreOpen ? "collapse" : "expand"} sections + a walkthrough demo.
                    </CardDescription>
                  </div>
                  {annualCoreOpen ? (
                    <ChevronUp className="h-5 w-5 shrink-0 text-muted-foreground mt-1" />
                  ) : (
                    <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground mt-1" />
                  )}
                </button>
              </CardHeader>
              {annualCoreOpen && (
                <CardContent className="space-y-6">
                  <ol className="space-y-3 text-sm">
                    {[
                      { t: "Trends and Patterns", d: "Look for common themes in the types of incidents, locations/sites, individuals involved, staff involved, shift, day of week, and times of day. Compare current year to prior years." },
                      { t: "Systemic Issues", d: "Identify system-wide problems that may be contributing to incidents — staffing levels, training gaps, communication breakdowns, medication systems, environmental hazards, or BSP fidelity." },
                      { t: "Corrective Actions", d: "Document the actions your agency has taken or plans to take to address the identified issues and prevent recurrence. Each action should have an owner and a due date." },
                      { t: "Effectiveness of Actions", d: "Evaluate whether previous corrective actions have actually reduced incidents. Tie this year's data back to last year's prevention plan." },
                    ].map((item, i) => (
                      <li key={i} className="flex gap-3">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">{i + 1}</span>
                        <div>
                          <p className="font-medium text-foreground">{item.t}</p>
                          <p className="text-muted-foreground mt-0.5">{item.d}</p>
                        </div>
                      </li>
                    ))}
                  </ol>

                  <div className="rounded-lg border bg-muted/30 p-4 space-y-4">
                    <div className="flex items-center gap-2">
                      <FlaskConical className="h-4 w-4 text-primary" />
                      <h4 className="font-semibold text-foreground">Demo: how to complete &amp; submit the annual analysis</h4>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Walkthrough using a sample agency (Sunrise Supports, CY {new Date().getFullYear() - 1}) with 42 UIs and 7 MUIs.
                    </p>

                    <ol className="space-y-3 text-sm">
                      {[
                        {
                          t: "Step 1 — Pull the full-year log",
                          d: "In MyLearning → ITS, run \"MUI/UI Log by Date Range\" for 1/1–12/31. Export to CSV. Reconcile against your internal incident tracker so counts match before analysis."
                        },
                        {
                          t: "Step 2 — Build the trend table",
                          d: "Group incidents by category, site, shift, individual, and staff. Demo example: 18 of 42 UIs occurred on 2nd shift at the Elm St. site → flag as trend."
                        },
                        {
                          t: "Step 3 — Write Trends & Patterns",
                          d: "One paragraph per trend with the number, comparison to prior year, and the population/location affected. Example: \"2nd-shift UIs at Elm St. rose from 9 (CY-1) to 18 (CY) — a 100% increase.\""
                        },
                        {
                          t: "Step 4 — Identify Systemic Issues",
                          d: "For each trend, name the root cause(s). Example: \"Elm St. 2nd shift ran 4 of 12 weeks below 1:3 ratio; 2 new DSPs had not completed BSP training before working independently.\""
                        },
                        {
                          t: "Step 5 — Write Corrective Actions",
                          d: "Each action needs Owner + Due Date + Measure. Example: \"QA Lead will require BSP sign-off before solo shifts by 3/1; HR will hire 1 FTE for Elm St. 2nd shift by 4/15.\""
                        },
                        {
                          t: "Step 6 — Evaluate last year's actions",
                          d: "Pull last year's prevention plan. For each action, mark Effective / Partially Effective / Not Effective with evidence. Example: \"CY-1 med-pass retraining → med errors dropped from 11 to 4 = Effective.\""
                        },
                        {
                          t: "Step 7 — Leadership review & signature",
                          d: "CEO/Administrator signs and dates the cover page. Present to governing body and capture meeting minutes referencing the analysis."
                        },
                        {
                          t: "Step 8 — Distribute to staff",
                          d: "Share at all-staff meeting (or email memo if remote). Document distribution: sign-in sheet or email receipt. Post a summary where individuals/guardians can request it."
                        },
                        {
                          t: "Step 9 — File & retain",
                          d: "Save signed PDF in your QA binder (digital + physical). Retain for 7 years. Add to your DODD survey \"ready file\" so it's pulled instantly during inspection."
                        },
                        {
                          t: "Step 10 — Submit / make available",
                          d: "DODD does not require upload — the analysis must be available on request during compliance review or site visit. County boards and MCOs may request a copy; email PDF with cover letter when asked."
                        },
                      ].map((item, i) => (
                        <li key={i} className="flex gap-3">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-foreground">{i + 1}</span>
                          <div>
                            <p className="font-medium text-foreground">{item.t}</p>
                            <p className="text-muted-foreground mt-0.5">{item.d}</p>
                          </div>
                        </li>
                      ))}
                    </ol>

                    <Alert>
                      <Info className="h-4 w-4" />
                      <AlertTitle>Tip</AlertTitle>
                      <AlertDescription className="text-xs">
                        Toggle Demo Mode at the top of this page to populate the trend tables with the Sunrise Supports sample data and walk through steps 2–6 against real-looking numbers.
                      </AlertDescription>
                    </Alert>
                  </div>
                </CardContent>
              )}
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  Additional required elements
                </CardTitle>
                <CardDescription>Operational items DODD surveyors look for alongside the four core sections.</CardDescription>
              </CardHeader>
              <CardContent>
                <ol className="space-y-3 text-sm">
                  {[
                    { t: "Aggregate counts by MUI category", d: "Total MUIs and UIs for the year, broken out by category (Death, Neglect, Physical Abuse, Sexual Abuse, Misappropriation, Exploitation, Medical Emergency, Law Enforcement, Missing, PRN Psychotropic, Prohibited Sexual Relations, Rights Code, Significant Injury, Unapproved Behavior Support, Unscheduled Hospitalization)." },
                    { t: "Training implications", d: "Document any new or refresher training, policy updates, or BSP revisions triggered by the analysis." },
                    { t: "Leadership review & signature", d: "Reviewed and signed by the CEO/Administrator and shared with the governing body. Keep signature page in the file." },
                    { t: "Distribution", d: "Share results with staff (all-staff meeting or memo) and make summary available to individuals served and guardians on request." },
                    { t: "Retention", d: "Retain the analysis and supporting incident logs for at least 7 years; readily available during DODD survey." },
                  ].map((item, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">{i + 1}</span>
                      <div>
                        <p className="font-medium text-foreground">{item.t}</p>
                        <p className="text-muted-foreground mt-0.5">{item.d}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Suggested timeline</CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-2 text-muted-foreground">
                <p><strong className="text-foreground">Dec 1–15:</strong> Pull full-year MUI/UI log from ITS; reconcile against internal incident tracker.</p>
                <p><strong className="text-foreground">Dec 15–31:</strong> Draft trend analysis and prevention plan with QA Lead.</p>
                <p><strong className="text-foreground">Jan 1–15:</strong> Leadership review and signature.</p>
                <p><strong className="text-foreground">Jan 15–31:</strong> Distribute to staff, file final copy, update training calendar.</p>
              </CardContent>
            </Card>

            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Common audit findings</AlertTitle>
              <AlertDescription>
                Missing or late analysis, no leadership signature, no trend comparison to prior year, prevention plan with no owners or due dates, no evaluation of last year's corrective actions, no evidence of staff distribution.
              </AlertDescription>
            </Alert>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Sources</CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-2">
                <Button variant="outline" className="w-full justify-start" asChild>
                  <a href="https://codes.ohio.gov/ohio-administrative-code/rule/5123-17-02" target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    OAC 5123-17-02 — Analysis of trends and patterns of MUIs and UIs
                  </a>
                </Button>
                <Button variant="outline" className="w-full justify-start" asChild>
                  <a href="https://dodd.ohio.gov/health-and-welfare/ui-mui/mui-reporting" target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    DODD MUI/UI Rule and Reporting Guidance
                  </a>
                </Button>
              </CardContent>
            </Card>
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
                    <p className="text-sm text-foreground">
                      Within 90 days of hire - covers recognition, reporting, and documentation
                    </p>
                  </div>
                  <div className="p-4 rounded-lg border">
                    <h4 className="font-semibold mb-2">Annual Refresher</h4>
                    <p className="text-sm text-foreground">
                      Required yearly - updates on rule changes and case studies
                    </p>
                  </div>
                  <div className="p-4 rounded-lg border">
                    <h4 className="font-semibold mb-2">Investigator Training</h4>
                    <p className="text-sm text-foreground">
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
