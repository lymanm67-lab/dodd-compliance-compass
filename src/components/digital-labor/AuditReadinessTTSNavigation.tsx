import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Volume2, VolumeX, Pause, Play, ChevronDown, Navigation } from "lucide-react";
import { speakText, stopSpeaking, pauseSpeaking, resumeSpeaking, waitForVoices } from "@/lib/speechUtils";

interface AuditReadinessTTSNavigationProps {
  activeTab: string;
}

const TAB_SCRIPTS: Record<string, { title: string; script: string }> = {
  overview: {
    title: "Overview",
    script: `Welcome to the Audit Readiness Specialist — your 24/7 A-I compliance worker for Ohio D-O-D-D providers.

This Overview tab is your command center. At the top, you'll see your Ready Score — a single number from 0 to 100 that tells you how audit-ready your agency is right now. Think of it like a credit score for compliance. Above 80 is excellent. Between 60 and 80 means you have gaps to close. Below 60 requires urgent attention.

Below the score, you'll see module-level breakdowns for certifications, documents, billing, events, and E-H-R. Each module shows its own score and issue count so you know exactly where to focus.

Here's a real-world scenario: Imagine a D-O-D-D surveyor shows up Monday morning. They ask for fire drill logs, staff certifications, and I-S-P reviews. Without this tool, you'd spend hours digging through filing cabinets and spreadsheets. With the Audit Readiness Specialist, you pull up this dashboard, see your 74% score, and know exactly which 8 items need attention — before the surveyor even asks.

Common pitfall: Many providers only check compliance status when a survey is announced. By then, it's too late to fix expired certifications or missing documentation. This tool runs weekly scans so you're always prepared.

To run a scan, click the Run Scan button. The A-I analyzes your certifications, documents, billing claims, incidents, and care plans against O-A-C rules and generates findings automatically.`
  },
  tasks: {
    title: "Tasks",
    script: `You're on the Tasks tab. This is where the Audit Readiness Specialist turns findings into actionable work items.

Each task has four key elements: a severity level — critical, high, medium, or low — that tells you what to fix first. A rule reference linking to the specific O-A-C regulation. An A-I confidence score showing how certain the system is about the finding. And a draft fix with suggested corrective language you can copy and use.

Here's how it works in practice: The A-I scans your certifications and finds that Maria Lopez's C-P-R certification expired on January 15th. It creates a critical task, references O-A-C 5123-2-02-C-1, and drafts a fix: "Schedule Maria for recertification at the nearest Red Cross class on February 22nd."

Scenario — The Escalation: Some tasks require human judgment. For example, scheduling an overdue I-S-P review requires coordinating with the S-S-A — something the A-I can't do. These tasks get escalated with a note explaining why and what you need to do. Always check escalated tasks first.

Pitfall to avoid: Don't ignore medium and low severity tasks. A missing staff meeting minutes upload seems minor, but during a survey, it demonstrates a pattern of poor documentation practices. Address all findings within their due dates.

Use the status filters to focus on open items, then work through them by severity. Mark tasks as resolved once you've taken action.`
  },
  approvals: {
    title: "Approvals",
    script: `You're on the Approvals tab. This is your quality control checkpoint — where the A-I suggests fixes and you decide whether to apply them.

The Audit Readiness Specialist operates in "Act with Approval" mode. It never makes changes to your records without your permission. Instead, it drafts corrective actions — like letters, training schedules, or documentation updates — and presents them here for your review.

Example scenario: The A-I finds that two staff members haven't signed their 2026 Rights of Individuals acknowledgement. It drafts an email template you can send to Sarah Kim and Tom Wilson with the form attached and a deadline. You review the draft, make any edits, and approve it.

Another example: A denied billing claim needs resubmission with a corrected modifier code. The A-I drafts the corrected claim details and highlights exactly what changed. You verify the correction and approve the resubmission.

Pitfall: Don't approve drafts without reading them. The A-I is accurate 85 to 97 percent of the time, but your agency context matters. A draft fix might reference the wrong staff member or suggest a timeline that conflicts with your schedule. Always review before approving.

Think of this tab as your A-I assistant's outbox — everything here is ready for your stamp of approval.`
  },
  evidence: {
    title: "Evidence",
    script: `You're on the Evidence tab — the Missing Evidence List. This is one of the most valuable deliverables from the Audit Readiness Specialist.

During a D-O-D-D survey, the surveyor asks for evidence that you're meeting each regulatory requirement. Missing evidence is the number one reason agencies receive citations. This tab shows you exactly what's missing, organized by source module and priority.

Each item includes: the specific document or record that's missing, which O-A-C rule requires it, the priority level, and a suggested action to resolve it.

Real-world scenario: It's February and the system flags that your Q1 fire drill log is missing. O-A-C 5123-2-08-F requires quarterly fire drills. Without this alert, you might not notice until the surveyor asks — and by then, you can't go back in time to conduct the drill. The system catches this with enough lead time to act.

Another scenario: Vehicle inspection logs are required monthly. The system notices February's log hasn't been uploaded and alerts you before the month ends.

Pitfall: Some providers assume that conducting the drill is enough. It's not — you must document it with signed attendance sheets and upload it to your records. The A-I checks for the documentation, not just the activity.

Review this list weekly. Aim for zero missing evidence items before any anticipated review window.`
  },
  library: {
    title: "Golden Library",
    script: `You're on the Golden Library tab. This is the knowledge base that powers the Audit Readiness Specialist's intelligence.

The Golden Library has four tiers. Tier 1 is Gold Standards — your approved templates, S-O-Ps, and checklists that represent how your agency should operate. Tier 2 is Workflow Standards — internal definitions of what "complete" means for each process. Tier 3 is Agency Context — your specific policies, history, and preferences. Tier 4 is Regulatory References — versioned O-A-C rules the A-I cites in every finding.

Why does this matter? When the A-I finds a gap and drafts a fix, it pulls the corrective language from your own approved templates — not generic advice from the internet. This means draft fixes match your agency's voice, forms, and procedures.

Example: When the A-I recommends conducting a fire drill, it doesn't just say "do a fire drill." It says "Use the template in Document Vault, Safety, Fire Drill Log version 3" — because that's your agency's gold standard template stored in Tier 1.

Pitfall: If the Golden Library is empty or outdated, the A-I's recommendations will be generic. Take time during setup to upload your best templates and define your workflows. The more context you provide, the more accurate and agency-specific the outputs become.

This is what separates the Audit Readiness Specialist from generic compliance tools — it learns your agency's way of working.`
  },
  requirements: {
    title: "Evidence Requirements",
    script: `You're on the Evidence Requirements tab. This is your structured reference for what documentation is required by each O-A-C rule area.

Think of this as your compliance checklist — organized by regulation, showing exactly what evidence a surveyor expects to see. Each requirement links back to the Golden Library so you can quickly find your agency's approved template for that item.

For example, under O-A-C 5123-2-02 Staff Requirements, you'll see requirements for C-P-R certification, First Aid certification, Med-Admin certification, rights training acknowledgement, and background checks. Each one specifies the renewal frequency, acceptable documentation formats, and where to store it.

This tab is especially useful during onboarding. When you hire a new D-S-P, pull up the Staff Requirements section to see every certification and training they need before they can deliver services.

Pitfall: Requirements change. O-A-C rules are updated periodically, and the Audit Readiness Specialist refreshes its Tier 4 regulatory references quarterly. But always verify critical requirements against the latest D-O-D-D bulletins, especially after rule change announcements on the Resources page.

Use this tab as your training tool for new administrators and Q-A leads. It's the definitive answer to "what do I need to have ready?"`
  },
  evaluation: {
    title: "Metrics",
    script: `You're on the Metrics tab — your performance scoreboard for the Audit Readiness Specialist.

This tab answers the question: "Is this tool actually working?" It tracks four key success metrics. First, Evidence Present Percentage — the share of required items that have documentation on file. Target is 95 percent or higher. Second, Gaps Closed — how many compliance gaps were resolved before their deadlines. Target is 90 percent. Third, Days Since Unresolved High Risk — how long critical findings have been open. Target is less than 7 days. Fourth, Estimated Hours Saved — the administrative time the A-I saves your team each week.

You'll also see weekly trends showing your Ready Score over time and a run history log of every scan the system has performed.

Real-world scenario: You're presenting to your board or to a prospective M-C-O partner. You pull up the Metrics tab and show that your evidence presence rate went from 62 percent to 94 percent in 8 weeks, and your team saved 40 hours of manual compliance checking per month. That's a powerful story.

Pitfall: Don't focus only on the Ready Score number. A score of 80 with 2 unresolved critical items is worse than a score of 72 with zero critical items. Always prioritize resolving critical findings regardless of the overall score.

Export your metrics as C-S-V for reporting or board presentations using the export button.`
  },
  "audit-log": {
    title: "Audit Log",
    script: `You're on the Audit Log tab. This is the complete, tamper-proof record of every action the A-I has taken on your behalf.

Every scan, every task created, every draft fix generated, every escalation — it's all logged here with timestamps, confidence scores, and source references. This isn't just for your benefit — it's for the surveyor's benefit too.

During a D-O-D-D survey, if a surveyor questions how you identified and resolved a compliance gap, you point to this log. It shows: when the A-I detected the issue, what rule it referenced, what fix it recommended, and when your team resolved it. That's a documented quality improvement process — which is exactly what surveyors want to see.

Scenario: A surveyor asks "How did you discover that Maria's C-P-R was expired?" You show the audit log entry: "February 15, 2026, 10:00 A-M — Automated scan detected expired certification for Maria Lopez, O-A-C 5123-2-02-C-1, confidence 97 percent, task created with draft fix." That demonstrates proactive compliance management.

Pitfall: The audit log is only valuable if you act on the findings. A log full of unresolved critical tasks actually works against you — it shows the surveyor that you knew about problems and didn't fix them. Always pair audit log transparency with task resolution.

The log is read-only and cannot be edited, ensuring its integrity as an audit trail.`
  },
  roadmap: {
    title: "Roadmap",
    script: `You're on the Roadmap tab. This shows the 90-day rollout plan for the Audit Readiness Specialist and tracks which capabilities are live.

The roadmap is divided into three phases. Phase 1, Foundation, covers days 1 through 30 — building the scan engine, task creation, escalation workflows, and audit trail. Phase 2, Intelligence, covers days 31 through 60 — adding draft fixes, missing evidence detection, and per-module scoring. Phase 3, Action, covers days 61 through 90 — enabling approval workflows, the Golden Library, evidence requirements, and evaluation dashboards.

Each milestone shows its completion status. You can see exactly what's been built and what's coming next.

This transparency is intentional. As a provider, you should know exactly what your A-I worker can and cannot do today. If a milestone is marked "upcoming," don't expect that functionality yet — and don't be surprised when it appears in a future update.

Use this tab during onboarding to set expectations with your team about what the system does now versus what's planned.`
  },
  pricing: {
    title: "Setup Offer",
    script: `You're on the Offer tab. This explains the Done-For-You setup for the Audit Readiness Specialist.

The setup includes six steps: workflow mapping to understand your agency's processes, Golden Library build to load your templates and standards, provider onboarding intake, integration with your existing FocusOS modules, guardrails and permissions configuration, and a test suite with go-live checklist.

After setup, you receive ongoing monthly service including monitoring, optimization, new templates added monthly, quarterly rules refresh, and a monthly performance report.

The performance guarantee is straightforward: if the Audit Readiness Specialist does not produce the weekly Risk Digest and Missing Evidence List consistently for 30 days after go-live, the team keeps working at no cost until it does.

Success is measured by three outcomes: citations avoided, time saved, and the percentage of issues resolved before official review. These are real, measurable results — not vague promises.

This offer is included with Professional, Agency, and Enterprise plans. If you're on the Growth plan and want access, consider upgrading to unlock the full Audit Readiness Specialist capability.`
  },
};

export function AuditReadinessTTSNavigation({ activeTab }: AuditReadinessTTSNavigationProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [voicesReady, setVoicesReady] = useState(false);

  const currentScript = TAB_SCRIPTS[activeTab] || TAB_SCRIPTS.overview;

  useEffect(() => {
    waitForVoices().then((voices) => {
      setVoicesReady(voices.length > 0);
    });

    return () => {
      stopSpeaking();
    };
  }, []);

  // Stop speaking when tab changes
  useEffect(() => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      setIsPaused(false);
    }
  }, [activeTab]);

  const handleSpeak = useCallback(() => {
    if (isSpeaking && !isPaused) {
      pauseSpeaking();
      setIsPaused(true);
    } else if (isPaused) {
      resumeSpeaking();
      setIsPaused(false);
    } else {
      speakText(currentScript.script);
      setIsSpeaking(true);
      setIsPaused(false);

      if (window.speechSynthesis) {
        const checkSpeaking = setInterval(() => {
          if (!window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
            setIsSpeaking(false);
            setIsPaused(false);
            clearInterval(checkSpeaking);
          }
        }, 500);
      }
    }
  }, [isSpeaking, isPaused, currentScript.script]);

  const handleStop = useCallback(() => {
    stopSpeaking();
    setIsSpeaking(false);
    setIsPaused(false);
  }, []);

  if (!voicesReady) return null;

  return (
    <div className="mb-4">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant={isSpeaking ? "default" : "outline"}
            size="sm"
            onClick={handleSpeak}
            className="gap-2"
          >
            {isSpeaking && !isPaused ? (
              <>
                <Pause className="h-4 w-4" />
                Pause
              </>
            ) : isPaused ? (
              <>
                <Play className="h-4 w-4" />
                Resume
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4" />
                Listen to {currentScript.title}
              </>
            )}
          </Button>

          {isSpeaking && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleStop}
              className="gap-2"
            >
              <VolumeX className="h-4 w-4" />
              Stop
            </Button>
          )}

          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-1">
              <Navigation className="h-4 w-4" />
              <span className="hidden sm:inline">Transcript</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
            </Button>
          </CollapsibleTrigger>

          <Badge variant="outline" className="text-xs">
            {currentScript.title}
          </Badge>
        </div>

        <CollapsibleContent>
          <div className="mt-3 p-4 rounded-lg bg-muted/50 border">
            <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
              <Volume2 className="h-4 w-4 text-primary" />
              Audio Transcript
            </h4>
            <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
              {currentScript.script}
            </p>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
