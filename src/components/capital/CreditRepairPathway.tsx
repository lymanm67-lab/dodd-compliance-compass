import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import {
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronRight,
  Clock,
  Lightbulb,
  ArrowRight,
  FileSearch,
  BarChart3,
  FileWarning,
  Eye,
  Hammer,
  Shield,
  Send,
  Timer,
  CreditCard,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface PathwayStep {
  id: string;
  phase: string;
  phaseIcon: React.ReactNode;
  phaseColor: string;
  title: string;
  description: string;
  instructions: string[];
  proTip: string;
  timeEstimate: string;
  navigateTo?: string;
  actionLabel?: string;
}

const PHASES = [
  { key: "gather", label: "Gather", color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20" },
  { key: "analyze", label: "Analyze", color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20" },
  { key: "dispute", label: "Dispute", color: "text-red-400", bg: "bg-red-500/10 border-red-500/20" },
  { key: "track", label: "Track", color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/20" },
  { key: "rebuild", label: "Rebuild", color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" },
];

const STEPS: PathwayStep[] = [
  {
    id: "gather-1",
    phase: "gather",
    phaseIcon: <FileSearch className="h-4 w-4" />,
    phaseColor: "text-blue-400",
    title: "Pull All 3 Bureau Reports",
    description: "Obtain your credit reports from Equifax, Experian, and TransUnion — the foundation of everything.",
    instructions: [
      "Visit AnnualCreditReport.com for free official reports",
      "Download reports as PDF or HTML for best parsing results",
      "Upload each report using the Credit Report Importer above",
      "Ensure all 3 bureaus are represented for a complete picture",
    ],
    proTip: "HTML format gives the most accurate AI parsing. If PDF fails, try saving as HTML from your browser.",
    timeEstimate: "15–30 min",
    navigateTo: "credit",
    actionLabel: "Go to Importer",
  },
  {
    id: "gather-2",
    phase: "gather",
    phaseIcon: <FileSearch className="h-4 w-4" />,
    phaseColor: "text-blue-400",
    title: "Verify Personal Information",
    description: "Check that your name, addresses, SSN, and employer info are correct across all bureaus.",
    instructions: [
      "Compare personal info across all 3 reports",
      "Flag any incorrect names, addresses, or SSN variations",
      "Note outdated employer information",
      "Personal info errors can be disputed just like account errors",
    ],
    proTip: "Incorrect personal info can cause mixed files — where someone else's accounts appear on your report.",
    timeEstimate: "10 min",
  },
  {
    id: "analyze-1",
    phase: "analyze",
    phaseIcon: <BarChart3 className="h-4 w-4" />,
    phaseColor: "text-amber-400",
    title: "Run Metro2 Compliance Scan",
    description: "Use the Metro2 Risk Scanner to identify reporting format violations that strengthen disputes.",
    instructions: [
      "Navigate to the Metro2 Scanner tab",
      "Review each flagged violation against §8.1 standards",
      "Note accounts with missing or incorrect status codes",
      "Prioritize high-severity violations for disputes",
    ],
    proTip: "Metro2 violations are factual errors — bureaus must correct them regardless of the debt's validity.",
    timeEstimate: "15 min",
    navigateTo: "metro2",
    actionLabel: "Open Metro2 Scanner",
  },
  {
    id: "analyze-2",
    phase: "analyze",
    phaseIcon: <Eye className="h-4 w-4" />,
    phaseColor: "text-amber-400",
    title: "Identify Negative Items & Prioritize",
    description: "Review all negative accounts and rank them by impact on your credit score.",
    instructions: [
      "Filter accounts by status (collection, charge-off, late)",
      "Check dates — items older than 7 years should auto-remove",
      "Identify duplicate accounts reported across bureaus",
      "Rank items: highest balance negatives have most score impact",
    ],
    proTip: "A single collection removal can boost your score 30–50 points. Focus on accounts with the highest balances first.",
    timeEstimate: "20 min",
  },
  {
    id: "dispute-1",
    phase: "dispute",
    phaseIcon: <FileWarning className="h-4 w-4" />,
    phaseColor: "text-red-400",
    title: "Generate Dispute Letters",
    description: "Use the Dispute Manager to create FCRA-compliant dispute letters for each identified issue.",
    instructions: [
      "Open the Dispute Manager tab",
      "Select the account and bureau to dispute",
      "Choose the appropriate dispute reason (inaccuracy, obsolete, not mine, etc.)",
      "Generate the letter — the system uses FCRA-compliant templates",
      "Review and customize the letter before sending",
    ],
    proTip: "Dispute one issue per letter for best results. Bureaus can dismiss 'bulk' disputes as frivolous.",
    timeEstimate: "30 min",
    navigateTo: "disputes",
    actionLabel: "Open Dispute Manager",
  },
  {
    id: "dispute-2",
    phase: "dispute",
    phaseIcon: <Send className="h-4 w-4" />,
    phaseColor: "text-red-400",
    title: "Submit Disputes to Bureaus",
    description: "Send dispute letters via certified mail or online portals, keeping proof of submission.",
    instructions: [
      "Send via USPS Certified Mail with Return Receipt for paper trail",
      "Alternatively, file online at each bureau's dispute center",
      "Keep copies of everything — letters, tracking numbers, confirmations",
      "Mark submission date in the Dispute Manager for tracking",
    ],
    proTip: "Certified mail creates a legal paper trail. Online disputes are faster but harder to prove you sent.",
    timeEstimate: "20 min",
  },
  {
    id: "track-1",
    phase: "track",
    phaseIcon: <Timer className="h-4 w-4" />,
    phaseColor: "text-purple-400",
    title: "Monitor 30-Day Response Window",
    description: "Bureaus have 30 days (45 with additional info) to investigate and respond to disputes.",
    instructions: [
      "Set calendar reminders for the 30-day and 45-day marks",
      "Check the Dispute Manager for status updates",
      "If no response in 30 days, the item must be removed per FCRA §611",
      "Document any bureau responses or requests for additional info",
    ],
    proTip: "No response in 30 days = automatic deletion requirement. This is one of the most powerful FCRA protections.",
    timeEstimate: "Ongoing (30 days)",
    navigateTo: "disputes",
    actionLabel: "Track Disputes",
  },
  {
    id: "track-2",
    phase: "track",
    phaseIcon: <Shield className="h-4 w-4" />,
    phaseColor: "text-purple-400",
    title: "Handle Bureau Responses",
    description: "Review investigation results and escalate if items aren't corrected.",
    instructions: [
      "Review the updated report sent by the bureau",
      "If verified — gather more evidence and re-dispute with new information",
      "If deleted — confirm removal on the updated report",
      "If modified — check if the correction is accurate",
      "Escalate unresolved items to CFPB if needed",
    ],
    proTip: "You can re-dispute with new evidence unlimited times. Each round often removes additional items.",
    timeEstimate: "15 min per response",
  },
  {
    id: "rebuild-1",
    phase: "rebuild",
    phaseIcon: <CreditCard className="h-4 w-4" />,
    phaseColor: "text-emerald-400",
    title: "Build Positive Credit History",
    description: "Add positive tradelines and establish new credit to rebuild your profile.",
    instructions: [
      "Open the Business Credit Builder for agency credit building",
      "Consider a secured credit card for personal credit rebuilding",
      "Become an authorized user on a family member's old, positive account",
      "Look into credit-builder loans from local credit unions",
    ],
    proTip: "A secured card with on-time payments for 6 months can add 50+ points. Keep utilization under 10%.",
    timeEstimate: "30 min setup, 6+ months building",
    navigateTo: "biz-credit",
    actionLabel: "Business Credit Builder",
  },
  {
    id: "rebuild-2",
    phase: "rebuild",
    phaseIcon: <TrendingUp className="h-4 w-4" />,
    phaseColor: "text-emerald-400",
    title: "Monitor Score & Maintain Progress",
    description: "Set up ongoing monitoring and maintain the credit hygiene habits you've built.",
    instructions: [
      "Re-pull reports every 90 days to verify changes stuck",
      "Set up the Capital Alerts for ongoing monitoring",
      "Keep credit utilization below 30% (ideally under 10%)",
      "Never miss a payment — set up autopay on everything",
      "Review your Funding Readiness Score quarterly",
    ],
    proTip: "Credit repair isn't one-and-done. The best scores come from consistent habits over 12–24 months.",
    timeEstimate: "Ongoing",
    navigateTo: "alerts",
    actionLabel: "Set Up Alerts",
  },
];

interface CreditRepairPathwayProps {
  onNavigate?: (tab: string) => void;
}

export function CreditRepairPathway({ onNavigate }: CreditRepairPathwayProps) {
  const [completedSteps, setCompletedSteps] = useLocalStorage<string[]>("focusos-credit-pathway-progress", []);
  const [expandedStep, setExpandedStep] = useState<string | null>(null);

  const completedCount = completedSteps.length;
  const progressPct = Math.round((completedCount / STEPS.length) * 100);

  const toggleStep = (stepId: string) => {
    setCompletedSteps((prev) =>
      prev.includes(stepId) ? prev.filter((s) => s !== stepId) : [...prev, stepId]
    );
  };

  const toggleExpand = (stepId: string) => {
    setExpandedStep((prev) => (prev === stepId ? null : stepId));
  };

  const getPhaseProgress = (phaseKey: string) => {
    const phaseSteps = STEPS.filter((s) => s.phase === phaseKey);
    const done = phaseSteps.filter((s) => completedSteps.includes(s.id)).length;
    return { done, total: phaseSteps.length };
  };

  return (
    <Card className="border-emerald-500/20">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Hammer className="h-5 w-5 text-emerald-400" />
            Credit Repair Pathway
          </CardTitle>
          <Badge variant="outline" className="text-xs">
            {completedCount}/{STEPS.length} steps
          </Badge>
        </div>
        <div className="space-y-1.5 mt-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Overall Progress</span>
            <span>{progressPct}%</span>
          </div>
          <Progress value={progressPct} className="h-2" />
        </div>
        {/* Phase indicators */}
        <div className="flex flex-wrap gap-2 mt-3">
          {PHASES.map((phase) => {
            const { done, total } = getPhaseProgress(phase.key);
            return (
              <Badge
                key={phase.key}
                variant="outline"
                className={cn("text-xs gap-1", phase.bg, phase.color)}
              >
                {phase.label} {done}/{total}
              </Badge>
            );
          })}
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {STEPS.map((step, index) => {
          const isCompleted = completedSteps.includes(step.id);
          const isExpanded = expandedStep === step.id;
          const showPhaseDivider =
            index === 0 || STEPS[index - 1].phase !== step.phase;
          const phase = PHASES.find((p) => p.key === step.phase)!;

          return (
            <div key={step.id}>
              {showPhaseDivider && (
                <div className={cn("flex items-center gap-2 mt-4 mb-2 px-1", phase.color)}>
                  {step.phaseIcon}
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    Phase: {phase.label}
                  </span>
                </div>
              )}
              <div
                className={cn(
                  "rounded-lg border transition-all",
                  isCompleted
                    ? "border-emerald-500/30 bg-emerald-500/5"
                    : "border-border bg-card hover:border-muted-foreground/30"
                )}
              >
                {/* Step header */}
                <div
                  className="flex items-center gap-3 p-3 cursor-pointer"
                  onClick={() => toggleExpand(step.id)}
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleStep(step.id);
                    }}
                    className="flex-shrink-0"
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    ) : (
                      <Circle className="h-5 w-5 text-muted-foreground/40" />
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "text-sm font-medium",
                          isCompleted && "line-through text-muted-foreground"
                        )}
                      >
                        {index + 1}. {step.title}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {step.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Badge variant="outline" className="text-[10px] gap-1">
                      <Clock className="h-3 w-3" />
                      {step.timeEstimate}
                    </Badge>
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                </div>

                {/* Expanded content */}
                {isExpanded && (
                  <div className="px-3 pb-3 pt-0 border-t border-border/50 mt-0 space-y-3">
                    <ol className="list-decimal list-inside space-y-1.5 text-xs text-muted-foreground mt-3 pl-1">
                      {step.instructions.map((inst, i) => (
                        <li key={i}>{inst}</li>
                      ))}
                    </ol>
                    <div className="flex items-start gap-2 rounded-md bg-amber-500/5 border border-amber-500/20 p-2.5">
                      <Lightbulb className="h-4 w-4 text-amber-400 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-amber-200/80">
                        <span className="font-semibold text-amber-400">Pro Tip:</span>{" "}
                        {step.proTip}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {step.navigateTo && onNavigate && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-xs gap-1.5"
                          onClick={() => onNavigate(step.navigateTo!)}
                        >
                          <ArrowRight className="h-3 w-3" />
                          {step.actionLabel || "Go to Module"}
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant={isCompleted ? "ghost" : "default"}
                        className="text-xs"
                        onClick={() => toggleStep(step.id)}
                      >
                        {isCompleted ? "Mark Incomplete" : "Mark Complete"}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
