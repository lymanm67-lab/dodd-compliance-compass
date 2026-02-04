import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  CheckCircle2, 
  Circle, 
  ExternalLink, 
  FileText, 
  Clock,
  AlertTriangle,
  Info,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";

interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  link?: string;
  linkLabel?: string;
  isExternal?: boolean;
  timeEstimate?: string;
  priority: "critical" | "high" | "medium";
  providerTypes: string[];
  dependencies?: string[];
  tips?: string[];
}

const PHASE_DATA: Record<string, { title: string; description: string; items: ChecklistItem[] }> = {
  "pre-launch": {
    title: "Pre-Launch Requirements",
    description: "Complete these before serving your first individual",
    items: [
      {
        id: "provider-agreement",
        title: "Provider Agreement with DODD",
        description: "Signed agreement establishing you as an approved provider",
        link: "https://dodd.ohio.gov/providers",
        linkLabel: "DODD Provider Portal",
        isExternal: true,
        timeEstimate: "2-4 weeks",
        priority: "critical",
        providerTypes: ["all"],
        tips: ["Start this process early—delays are common", "Have your EIN and NPI ready"]
      },
      {
        id: "liability-insurance",
        title: "General Liability Insurance",
        description: "Minimum $1M coverage required for most provider types",
        timeEstimate: "1-2 weeks",
        priority: "critical",
        providerTypes: ["all"],
        tips: ["Shop multiple carriers for HCBS-specific policies", "Professional liability is separate"]
      },
      {
        id: "bci-fbi-checks",
        title: "BCI/FBI Background Checks (All Staff)",
        description: "Criminal background checks must clear before any client contact",
        link: "/hr-hub",
        linkLabel: "Background Check Guide",
        timeEstimate: "2-6 weeks",
        priority: "critical",
        providerTypes: ["all"],
        dependencies: ["provider-agreement"],
        tips: ["Use WebCheck for faster processing", "Re-checks required every 5 years"]
      },
      {
        id: "policies-manual",
        title: "Policies & Procedures Manual",
        description: "Written policies covering all operational areas",
        link: "/documents",
        linkLabel: "Document Templates",
        timeEstimate: "1-2 weeks",
        priority: "critical",
        providerTypes: ["all"],
        tips: ["Use templates as starting points, customize for your agency"]
      },
      {
        id: "rapback-enrollment",
        title: "Rapback Enrollment",
        description: "Continuous criminal background monitoring for all staff",
        link: "https://www.ohioattorneygeneral.gov/Business/Services-for-Business/WebCheck/Rapback-Program",
        linkLabel: "Ohio Rapback Program",
        isExternal: true,
        timeEstimate: "1-2 weeks",
        priority: "high",
        providerTypes: ["all"],
        dependencies: ["bci-fbi-checks"]
      },
      {
        id: "mco-contracts",
        title: "MCO Credentialing & Contracts",
        description: "Contracts with managed care organizations for billing",
        link: "/billing",
        linkLabel: "MCO Contract Guide",
        timeEstimate: "4-12 weeks",
        priority: "high",
        providerTypes: ["home-health", "nemt", "adult-day", "agency"],
        tips: ["Start credentialing immediately—this is often the longest wait"]
      },
      {
        id: "evv-setup",
        title: "EVV System Setup",
        description: "Electronic Visit Verification enrollment and testing",
        link: "/evv",
        linkLabel: "EVV Setup Guide",
        timeEstimate: "1-2 weeks",
        priority: "high",
        providerTypes: ["home-health", "agency", "shared-living"],
        dependencies: ["provider-agreement"]
      },
      {
        id: "site-certification",
        title: "Site Certification/Inspection",
        description: "Physical site inspection for residential facilities",
        timeEstimate: "2-4 weeks",
        priority: "critical",
        providerTypes: ["group-home", "icf", "adult-day"],
        dependencies: ["provider-agreement", "liability-insurance"]
      }
    ]
  },
  "day-1-30": {
    title: "First 30 Days",
    description: "Essential documentation for your first month of operations",
    items: [
      {
        id: "intake-assessment",
        title: "Individual Intake Assessment",
        description: "Comprehensive assessment completed before or at service start",
        link: "/ehr",
        linkLabel: "Assessment Templates",
        timeEstimate: "1-2 hours per individual",
        priority: "critical",
        providerTypes: ["all"],
        tips: ["Document everything—verbal consents aren't sufficient"]
      },
      {
        id: "isp-participation",
        title: "ISP Meeting Participation",
        description: "Document attendance and input at ISP team meetings",
        timeEstimate: "Ongoing",
        priority: "critical",
        providerTypes: ["all"],
        tips: ["Keep copies of all ISP documents in your files"]
      },
      {
        id: "service-plan",
        title: "Service Implementation Plan",
        description: "Your agency's plan for implementing ISP goals",
        link: "/ehr",
        linkLabel: "Care Plan Builder",
        timeEstimate: "1 hour per individual",
        priority: "critical",
        providerTypes: ["all"],
        dependencies: ["intake-assessment", "isp-participation"]
      },
      {
        id: "staff-orientation",
        title: "Staff Orientation Documentation",
        description: "Completed orientation checklist for each staff member",
        link: "/hr-hub",
        linkLabel: "Orientation Checklist",
        timeEstimate: "8-16 hours per staff",
        priority: "high",
        providerTypes: ["all"]
      },
      {
        id: "emergency-contacts",
        title: "Emergency Contact Forms",
        description: "Current emergency contacts for all individuals served",
        timeEstimate: "15 min per individual",
        priority: "high",
        providerTypes: ["all"]
      },
      {
        id: "medication-setup",
        title: "Medication Administration Setup",
        description: "MAR sheets, delegated nursing, and medication storage protocols",
        link: "/site-prep",
        linkLabel: "Medication Protocols",
        timeEstimate: "2-4 hours",
        priority: "critical",
        providerTypes: ["group-home", "icf", "shared-living", "home-health"],
        tips: ["Delegated nursing required for non-licensed staff"]
      },
      {
        id: "transportation-docs",
        title: "Vehicle & Driver Documentation",
        description: "Driver credentials, vehicle inspections, and insurance",
        timeEstimate: "1-2 hours",
        priority: "critical",
        providerTypes: ["nemt", "adult-day"],
        tips: ["Daily pre-trip inspections are required"]
      }
    ]
  },
  "ongoing": {
    title: "Ongoing Documentation",
    description: "Regular documentation requirements during operations",
    items: [
      {
        id: "daily-notes",
        title: "Daily Service Documentation",
        description: "Notes documenting services provided each day",
        link: "/logs",
        linkLabel: "Documentation Templates",
        timeEstimate: "15-30 min daily",
        priority: "critical",
        providerTypes: ["all"],
        tips: ["Document during or immediately after service delivery"]
      },
      {
        id: "monthly-summaries",
        title: "Monthly Progress Summaries",
        description: "Summary of progress toward ISP goals each month",
        timeEstimate: "30-60 min monthly per individual",
        priority: "high",
        providerTypes: ["all"]
      },
      {
        id: "quarterly-reviews",
        title: "Quarterly Plan Reviews",
        description: "Formal review of service effectiveness every 90 days",
        timeEstimate: "1 hour quarterly per individual",
        priority: "high",
        providerTypes: ["all"],
        dependencies: ["monthly-summaries"]
      },
      {
        id: "incident-reports",
        title: "Incident/Unusual Occurrence Reports",
        description: "Document any incidents within required timeframes",
        link: "/incident-reporting",
        linkLabel: "Incident Reporting",
        timeEstimate: "As needed",
        priority: "critical",
        providerTypes: ["all"],
        tips: ["Most incidents must be reported within 24 hours"]
      },
      {
        id: "mui-reports",
        title: "MUI Reporting (Major Unusual Incidents)",
        description: "Report and follow-up on MUIs per OAC requirements",
        link: "/mui-reporting",
        linkLabel: "MUI Guide",
        timeEstimate: "As needed",
        priority: "critical",
        providerTypes: ["all"]
      },
      {
        id: "staff-supervision",
        title: "Staff Supervision Logs",
        description: "Documentation of regular staff supervision meetings",
        link: "/hr-hub",
        linkLabel: "Supervision Templates",
        timeEstimate: "30 min monthly per staff",
        priority: "high",
        providerTypes: ["all"]
      },
      {
        id: "training-records",
        title: "Ongoing Training Documentation",
        description: "Track required annual training for all staff",
        link: "/training-matrix",
        linkLabel: "Training Matrix",
        timeEstimate: "Ongoing",
        priority: "high",
        providerTypes: ["all"]
      },
      {
        id: "billing-docs",
        title: "Billing Documentation",
        description: "Complete records supporting all billed services",
        link: "/billing",
        linkLabel: "Billing Dashboard",
        timeEstimate: "Ongoing",
        priority: "critical",
        providerTypes: ["all"],
        tips: ["Documentation must support every unit billed"]
      }
    ]
  },
  "audit-ready": {
    title: "Audit-Ready Status",
    description: "Organize for survey and certification reviews",
    items: [
      {
        id: "personnel-files",
        title: "Personnel File Organization",
        description: "Complete files for each staff member with required documents",
        link: "/certifications",
        linkLabel: "Staff Credentials",
        timeEstimate: "1-2 hours per staff",
        priority: "critical",
        providerTypes: ["all"],
        tips: ["Surveyors often start with personnel files"]
      },
      {
        id: "individual-files",
        title: "Individual Record Organization",
        description: "Organized files for each person served",
        timeEstimate: "1-2 hours per individual",
        priority: "critical",
        providerTypes: ["all"]
      },
      {
        id: "policy-current",
        title: "Current Policies & Procedures",
        description: "Review and update all policies annually",
        link: "/documents",
        linkLabel: "Document Vault",
        timeEstimate: "4-8 hours annually",
        priority: "high",
        providerTypes: ["all"]
      },
      {
        id: "compliance-checklist",
        title: "Pre-Survey Compliance Checklist",
        description: "Self-audit using the Site Prep compliance checklist",
        link: "/site-prep",
        linkLabel: "Site Prep Checklist",
        timeEstimate: "2-4 hours",
        priority: "high",
        providerTypes: ["all"]
      },
      {
        id: "mock-audit",
        title: "Mock Audit Review",
        description: "Complete a practice audit before the real thing",
        link: "/mock-audit",
        linkLabel: "Mock Audit Tool",
        timeEstimate: "4-8 hours",
        priority: "medium",
        providerTypes: ["all"]
      },
      {
        id: "quick-reference",
        title: "Quick Reference Binder",
        description: "Key documents accessible for immediate surveyor requests",
        timeEstimate: "1-2 hours",
        priority: "high",
        providerTypes: ["all"],
        tips: ["Include: licenses, insurance, provider agreement, emergency protocols"]
      }
    ]
  }
};

interface DemoScenarioData {
  id: string;
  name: string;
  providerType: string;
  county: string;
  phase: string;
  description: string;
  completedItems: string[];
  inProgressItems: string[];
}

interface PaperworkPhaseChecklistProps {
  phase: string;
  providerType: string;
  demoScenario?: DemoScenarioData | null;
}

export function PaperworkPhaseChecklist({ phase, providerType, demoScenario }: PaperworkPhaseChecklistProps) {
  // Initialize completed items from demo scenario if available
  const getInitialCompleted = () => {
    if (demoScenario) {
      return new Set(demoScenario.completedItems);
    }
    return new Set<string>();
  };

  const [completedItems, setCompletedItems] = useState<Set<string>>(getInitialCompleted);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  // Update completed items when demo scenario changes
  useEffect(() => {
    if (demoScenario) {
      setCompletedItems(new Set(demoScenario.completedItems));
    } else {
      setCompletedItems(new Set());
    }
  }, [demoScenario]);

  const phaseData = PHASE_DATA[phase];
  if (!phaseData) return null;

  const filteredItems = phaseData.items.filter(item => 
    providerType === "all" || 
    item.providerTypes.includes("all") || 
    item.providerTypes.includes(providerType)
  );

  const toggleComplete = (id: string) => {
    setCompletedItems(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleExpanded = (id: string) => {
    setExpandedItems(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const completedCount = filteredItems.filter(item => completedItems.has(item.id)).length;
  const progress = filteredItems.length > 0 ? (completedCount / filteredItems.length) * 100 : 0;

  const priorityColors = {
    critical: "bg-red-500/10 text-red-600 border-red-500/30",
    high: "bg-amber-500/10 text-amber-600 border-amber-500/30",
    medium: "bg-blue-500/10 text-blue-600 border-blue-500/30"
  };

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl">{phaseData.title}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">{phaseData.description}</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-primary">{completedCount}/{filteredItems.length}</div>
            <p className="text-xs text-muted-foreground">completed</p>
          </div>
        </div>
        
        {/* Progress bar */}
        <div className="mt-4 h-2 bg-muted rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-primary rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3">
        {filteredItems.map((item, index) => {
          const isCompleted = completedItems.has(item.id);
          const isExpanded = expandedItems.has(item.id);
          
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Collapsible open={isExpanded} onOpenChange={() => toggleExpanded(item.id)}>
                <div className={cn(
                  "border rounded-lg p-4 transition-all",
                  isCompleted ? "bg-primary/5 border-primary/30" : "bg-card border-border hover:border-primary/30"
                )}>
                  <div className="flex items-start gap-3">
                    <Checkbox
                      checked={isCompleted}
                      onCheckedChange={() => toggleComplete(item.id)}
                      className="mt-1"
                    />
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className={cn(
                          "font-medium",
                          isCompleted && "line-through text-muted-foreground"
                        )}>
                          {item.title}
                        </h4>
                        <Badge variant="outline" className={priorityColors[item.priority]}>
                          {item.priority}
                        </Badge>
                        {item.timeEstimate && (
                          <Badge variant="outline" className="text-xs">
                            <Clock className="h-3 w-3 mr-1" />
                            {item.timeEstimate}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
                      
                      {/* Quick actions row */}
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        {item.link && (
                          item.isExternal ? (
                            <a
                              href={item.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                            >
                              <ExternalLink className="h-3 w-3" />
                              {item.linkLabel || "Learn more"}
                            </a>
                          ) : (
                            <Link
                              to={item.link}
                              className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                            >
                              <FileText className="h-3 w-3" />
                              {item.linkLabel || "Open tool"}
                            </Link>
                          )
                        )}
                        
                        {(item.tips || item.dependencies) && (
                          <CollapsibleTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-6 px-2 text-xs">
                              <Info className="h-3 w-3 mr-1" />
                              {isExpanded ? "Less info" : "More info"}
                              {isExpanded ? <ChevronUp className="h-3 w-3 ml-1" /> : <ChevronDown className="h-3 w-3 ml-1" />}
                            </Button>
                          </CollapsibleTrigger>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <CollapsibleContent>
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-4 pt-4 border-t space-y-3 ml-8"
                        >
                          {item.dependencies && item.dependencies.length > 0 && (
                            <div className="text-sm">
                              <span className="font-medium text-amber-600 flex items-center gap-1">
                                <AlertTriangle className="h-3.5 w-3.5" />
                                Depends on:
                              </span>
                              <ul className="mt-1 ml-4 text-muted-foreground">
                                {item.dependencies.map(dep => {
                                  const depItem = phaseData.items.find(i => i.id === dep);
                                  return depItem ? (
                                    <li key={dep} className="flex items-center gap-1.5">
                                      {completedItems.has(dep) ? (
                                        <CheckCircle2 className="h-3 w-3 text-green-500" />
                                      ) : (
                                        <Circle className="h-3 w-3" />
                                      )}
                                      {depItem.title}
                                    </li>
                                  ) : null;
                                })}
                              </ul>
                            </div>
                          )}
                          
                          {item.tips && item.tips.length > 0 && (
                            <div className="text-sm">
                              <span className="font-medium text-primary">Pro Tips:</span>
                              <ul className="mt-1 ml-4 text-muted-foreground space-y-1">
                                {item.tips.map((tip, i) => (
                                  <li key={i} className="flex items-start gap-1.5">
                                    <span className="text-primary mt-0.5">•</span>
                                    {tip}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </CollapsibleContent>
                </div>
              </Collapsible>
            </motion.div>
          );
        })}
        
        {filteredItems.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No specific requirements for this provider type in this phase.</p>
            <p className="text-sm">Select "All Provider Types" to see general requirements.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
