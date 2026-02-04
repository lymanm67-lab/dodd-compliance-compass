import { motion } from "framer-motion";
import { 
  Calendar, 
  Clock, 
  CalendarDays, 
  CalendarRange, 
  Zap,
  ExternalLink,
  Volume2,
  VolumeX
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useState } from "react";
import { speakText, stopSpeaking } from "@/lib/speechUtils";

interface ToolUsage {
  id: string;
  toolName: string;
  frequency: "daily" | "weekly" | "monthly" | "quarterly" | "as-needed";
  description: string;
  link: string;
  tips: string[];
  timeEstimate?: string;
}

const TOOL_USAGE: ToolUsage[] = [
  // Daily
  {
    id: "evv-daily",
    toolName: "EVV Clock-In/Out",
    frequency: "daily",
    description: "Staff must clock in at arrival and clock out at departure for every visit",
    link: "/evv",
    tips: ["Train staff: no EVV = no billing = no paycheck", "Check for missing entries before end of day"],
    timeEstimate: "2 min per visit"
  },
  {
    id: "daily-notes",
    toolName: "Service Documentation",
    frequency: "daily",
    description: "Document services immediately after delivery—same day, every day",
    link: "/logs",
    tips: ["Document before clocking out", "Be specific about what was accomplished"],
    timeEstimate: "10-15 min"
  },
  {
    id: "incident-immediate",
    toolName: "Incident Reporting",
    frequency: "daily",
    description: "Report incidents within 24 hours—check the Incident Hub for any pending reports",
    link: "/incident-reporting",
    tips: ["When in doubt, report it", "Better to withdraw than miss a required report"],
    timeEstimate: "15-30 min per incident"
  },
  // Weekly
  {
    id: "billing-review",
    toolName: "Billing Dashboard Review",
    frequency: "weekly",
    description: "Review pending claims, check for EVV mismatches, submit clean claims",
    link: "/billing",
    tips: ["Set a specific day (e.g., every Wednesday)", "Address denials same week they arrive"],
    timeEstimate: "30-60 min"
  },
  {
    id: "schedule-verification",
    toolName: "Staff Schedule Verification",
    frequency: "weekly",
    description: "Verify upcoming schedules match ISP authorizations and staff availability",
    link: "/schedules",
    tips: ["Check for overtime issues before they happen", "Confirm staff certifications are current"],
    timeEstimate: "20-30 min"
  },
  {
    id: "evv-exceptions",
    toolName: "EVV Exception Review",
    frequency: "weekly",
    description: "Review and resolve any EVV discrepancies or exceptions",
    link: "/evv",
    tips: ["Address exceptions within 7 days", "Document reasons for manual overrides"],
    timeEstimate: "15-30 min"
  },
  // Monthly
  {
    id: "compliance-calendar",
    toolName: "Compliance Calendar Check",
    frequency: "monthly",
    description: "Review upcoming deadlines, expiring certifications, and compliance events",
    link: "/compliance-calendar",
    tips: ["First Monday of each month", "Set reminders for items due next month"],
    timeEstimate: "30-45 min"
  },
  {
    id: "progress-summaries",
    toolName: "Monthly Progress Summaries",
    frequency: "monthly",
    description: "Compile monthly summaries of individual progress toward ISP goals",
    link: "/ehr",
    tips: ["Use daily notes as source material", "Focus on measurable progress"],
    timeEstimate: "30 min per individual"
  },
  {
    id: "remittance-reconciliation",
    toolName: "Remittance Reconciliation",
    frequency: "monthly",
    description: "Match payments received to claims submitted, identify discrepancies",
    link: "/billing",
    tips: ["Don't let reconciliation slide—problems compound", "Track write-offs and adjustments"],
    timeEstimate: "1-2 hours"
  },
  {
    id: "staff-supervision",
    toolName: "Staff Supervision Documentation",
    frequency: "monthly",
    description: "Document monthly supervision meetings with each staff member",
    link: "/hr-hub",
    tips: ["Use consistent format", "Document performance discussions"],
    timeEstimate: "30 min per staff"
  },
  // Quarterly
  {
    id: "policy-review",
    toolName: "Policy Review",
    frequency: "quarterly",
    description: "Review and update policies to reflect current operations and regulations",
    link: "/documents",
    tips: ["Schedule on your calendar", "Track changes and revision dates"],
    timeEstimate: "2-4 hours"
  },
  {
    id: "staff-evaluations",
    toolName: "Staff Performance Reviews",
    frequency: "quarterly",
    description: "Formal performance evaluations using IPAD methodology",
    link: "/hr-hub",
    tips: ["Tie to monthly supervision notes", "Document improvement plans"],
    timeEstimate: "1 hour per staff"
  },
  {
    id: "quarterly-plan-reviews",
    toolName: "Service Plan Reviews",
    frequency: "quarterly",
    description: "90-day review of service effectiveness and goal progress",
    link: "/ehr",
    tips: ["Involve individuals in their reviews", "Update plans based on progress"],
    timeEstimate: "1 hour per individual"
  },
  // As-Needed
  {
    id: "poc-helper",
    toolName: "POC Helper (Plan of Correction)",
    frequency: "as-needed",
    description: "Use when you receive survey citations to develop compliant response plans",
    link: "/poc-helper",
    tips: ["Address root causes, not just symptoms", "Use the DRIVEN Framework"],
    timeEstimate: "1-2 hours per citation"
  },
  {
    id: "new-hire-onboarding",
    toolName: "New Hire Onboarding",
    frequency: "as-needed",
    description: "Complete onboarding checklist for each new staff member",
    link: "/onboarding-new-hires",
    tips: ["Start background checks immediately", "Track orientation completion"],
    timeEstimate: "8-16 hours per hire"
  },
  {
    id: "intake-new-individual",
    toolName: "Individual Intake",
    frequency: "as-needed",
    description: "Complete intake assessment when beginning services for new individuals",
    link: "/ehr",
    tips: ["Don't start services without documentation", "Verify ISP is in hand"],
    timeEstimate: "1-2 hours"
  },
  {
    id: "mock-audit",
    toolName: "Mock Audit Tool",
    frequency: "as-needed",
    description: "Self-audit preparation before expected surveys or annually",
    link: "/mock-audit",
    tips: ["Run at least 30 days before expected survey", "Address findings immediately"],
    timeEstimate: "4-8 hours"
  }
];

const frequencyConfig = {
  daily: {
    icon: Clock,
    label: "Daily",
    color: "text-red-600",
    bgColor: "bg-red-500/10",
    borderColor: "border-red-500/30",
    description: "Essential tasks every working day"
  },
  weekly: {
    icon: CalendarDays,
    label: "Weekly",
    color: "text-amber-600",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30",
    description: "Schedule a specific day each week"
  },
  monthly: {
    icon: Calendar,
    label: "Monthly",
    color: "text-blue-600",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/30",
    description: "First week of each month"
  },
  quarterly: {
    icon: CalendarRange,
    label: "Quarterly",
    color: "text-purple-600",
    bgColor: "bg-purple-500/10",
    borderColor: "border-purple-500/30",
    description: "Every 90 days for plan reviews"
  },
  "as-needed": {
    icon: Zap,
    label: "As Needed",
    color: "text-emerald-600",
    bgColor: "bg-emerald-500/10",
    borderColor: "border-emerald-500/30",
    description: "Triggered by specific events"
  }
};

export function PlaybookToolFrequency() {
  const [isSpeaking, setIsSpeaking] = useState(false);

  const handleSpeakOverview = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }

    const text = `Here's your tool frequency guide. 
      Daily tasks include EVV clock-in and out, service documentation, and incident reporting. These happen every working day.
      Weekly tasks include billing dashboard review, schedule verification, and EVV exception review. Pick a consistent day each week.
      Monthly tasks include compliance calendar check, progress summaries, remittance reconciliation, and staff supervision documentation.
      Quarterly tasks include policy review, staff performance evaluations, and service plan reviews.
      As-needed tasks include POC Helper for citations, new hire onboarding, individual intake, and mock audits.
      Consistency is key. Build these into your routine and paperwork chaos becomes paperwork control.`;
    
    setIsSpeaking(true);
    speakText(text);
  };

  const groupedTools = Object.keys(frequencyConfig).reduce((acc, freq) => {
    acc[freq] = TOOL_USAGE.filter(t => t.frequency === freq);
    return acc;
  }, {} as Record<string, ToolUsage[]>);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Calendar className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-xl">Tool Frequency Guide</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                When to use each FocusOS tool for optimal compliance
              </p>
            </div>
          </div>
          
          <Button
            variant="outline"
            onClick={handleSpeakOverview}
          >
            {isSpeaking ? (
              <>
                <VolumeX className="h-4 w-4 mr-2" />
                Stop Overview
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4 mr-2" />
                Listen to Overview
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {Object.entries(frequencyConfig).map(([freq, config], groupIndex) => {
          const tools = groupedTools[freq];
          if (!tools || tools.length === 0) return null;
          
          return (
            <motion.div
              key={freq}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: groupIndex * 0.1 }}
            >
              <div className={`rounded-lg border ${config.borderColor} overflow-hidden`}>
                <div className={`p-3 ${config.bgColor} flex items-center gap-3`}>
                  <config.icon className={`h-5 w-5 ${config.color}`} />
                  <div>
                    <h3 className={`font-semibold ${config.color}`}>{config.label}</h3>
                    <p className="text-xs text-muted-foreground">{config.description}</p>
                  </div>
                </div>
                
                <div className="divide-y">
                  {tools.map((tool) => (
                    <div key={tool.id} className="p-3 hover:bg-muted/50 transition-colors">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-medium text-sm">{tool.toolName}</h4>
                            {tool.timeEstimate && (
                              <Badge variant="outline" className="text-xs">
                                <Clock className="h-3 w-3 mr-1" />
                                {tool.timeEstimate}
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">{tool.description}</p>
                          {tool.tips.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1">
                              {tool.tips.map((tip, i) => (
                                <span key={i} className="text-xs bg-muted px-2 py-0.5 rounded">
                                  💡 {tip}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <Link to={tool.link}>
                          <Button variant="ghost" size="sm" className="shrink-0">
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          );
        })}
      </CardContent>
    </Card>
  );
}
