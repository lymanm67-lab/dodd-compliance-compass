import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, Circle, Clock, Target, Rocket, Shield, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface RoadmapPhase {
  phase: number;
  title: string;
  timeframe: string;
  status: "complete" | "in_progress" | "upcoming";
  milestones: {
    title: string;
    status: "complete" | "in_progress" | "upcoming";
    description: string;
  }[];
}

const phases: RoadmapPhase[] = [
  {
    phase: 1,
    title: "Foundation — Scan & Identify",
    timeframe: "Days 1–30",
    status: "complete",
    milestones: [
      { title: "Audit Readiness Dashboard", status: "complete", description: "Central hub with Ready Score, risk areas, and executive summary" },
      { title: "AI Compliance Scan Engine", status: "complete", description: "Pulls from certs, training, incidents, documents, billing" },
      { title: "Task Creation from Findings", status: "complete", description: "Auto-generated tasks with severity, confidence, and OAC references" },
      { title: "Escalation Workflow", status: "complete", description: "Low-confidence items flagged for human review with context brief" },
      { title: "Full Audit Trail", status: "complete", description: "Every AI action logged with source, confidence, and timestamp" },
    ],
  },
  {
    phase: 2,
    title: "Intelligence — Draft & Score",
    timeframe: "Days 31–60",
    status: "complete",
    milestones: [
      { title: "Draft Fixes Engine", status: "complete", description: "AI-generated corrective language with copy, edit, and apply actions" },
      { title: "Missing Evidence List", status: "complete", description: "Grouped by source module with priority and suggested actions" },
      { title: "Per-Module Ready Scores", status: "complete", description: "Individual readiness scores for certifications, documents, billing, events" },
      { title: "Enhanced AI Analysis", status: "complete", description: "Module-level scoring with specific corrective language in all findings" },
    ],
  },
  {
    phase: 3,
    title: "Action — Approve & Execute",
    timeframe: "Days 61–90",
    status: "complete",
    milestones: [
      { title: "Act with Approval Mode", status: "complete", description: "AI suggests actions, human approves before execution" },
      { title: "90-Day Roadmap", status: "complete", description: "Visual progress tracker for Audit Readiness Specialist rollout" },
      { title: "QA Test Suite", status: "complete", description: "Automated tests for edge function and UI components" },
      { title: "Pricing & Offer Page", status: "complete", description: "In-app productized offer with guarantee and onboarding steps" },
      { title: "Golden Library (Knowledge Base)", status: "complete", description: "4-tier template system with versioning, citations, and admin UI" },
      { title: "Evidence Requirements", status: "complete", description: "Structured requirements by rule area linked to Golden Library" },
      { title: "Evaluation Dashboard & CSV Export", status: "complete", description: "Scoreboard metrics, run history, weekly trends, and CSV exports" },
      { title: "Worker Run Tracking", status: "complete", description: "Full run history with trigger type, duration, and results" },
      { title: "Weekly Cadence Automation", status: "upcoming", description: "Scheduled weekly scans with digest delivery" },
    ],
  },
];

const statusConfig = {
  complete: { icon: CheckCircle2, color: "text-green-500", bg: "bg-green-500/10", label: "Complete" },
  in_progress: { icon: Clock, color: "text-primary", bg: "bg-primary/10", label: "In Progress" },
  upcoming: { icon: Circle, color: "text-muted-foreground", bg: "bg-muted", label: "Upcoming" },
};

export function DigitalLaborRoadmap() {
  const totalMilestones = phases.reduce((acc, p) => acc + p.milestones.length, 0);
  const completedMilestones = phases.reduce(
    (acc, p) => acc + p.milestones.filter(m => m.status === "complete").length, 0
  );
  const progressPercent = Math.round((completedMilestones / totalMilestones) * 100);

  return (
    <div className="space-y-6">
      {/* Progress Summary */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              <h2 className="font-semibold text-lg">90-Day Roadmap Progress</h2>
            </div>
            <Badge variant="outline" className="text-sm">
              {completedMilestones}/{totalMilestones} milestones
            </Badge>
          </div>
          <Progress value={progressPercent} className="h-3" />
          <p className="text-xs text-muted-foreground mt-2">{progressPercent}% complete</p>
        </CardContent>
      </Card>

      {/* Phases */}
      {phases.map((phase) => {
        const phaseStatus = statusConfig[phase.status];
        const PhaseIcon = phase.phase === 1 ? Shield : phase.phase === 2 ? Zap : Rocket;
        const phaseComplete = phase.milestones.filter(m => m.status === "complete").length;
        const phaseTotal = phase.milestones.length;

        return (
          <Card key={phase.phase}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <div className={cn("p-1.5 rounded-lg", phaseStatus.bg)}>
                    <PhaseIcon className={cn("h-4 w-4", phaseStatus.color)} />
                  </div>
                  Phase {phase.phase}: {phase.title}
                </CardTitle>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">{phase.timeframe}</span>
                  <Badge variant="outline" className={cn("text-xs", phaseStatus.color)}>
                    {phaseStatus.label}
                  </Badge>
                </div>
              </div>
              <Progress
                value={(phaseComplete / phaseTotal) * 100}
                className="h-1.5 mt-2"
              />
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-2">
                {phase.milestones.map((milestone, idx) => {
                  const ms = statusConfig[milestone.status];
                  const MsIcon = ms.icon;
                  return (
                    <div key={idx} className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-accent/50 transition-colors">
                      <MsIcon className={cn("h-4 w-4 mt-0.5 shrink-0", ms.color)} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{milestone.title}</p>
                        <p className="text-xs text-muted-foreground">{milestone.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
