import { useState, useEffect, useMemo, useCallback } from "react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { 
  BarChart3, 
  Calendar, 
  CheckCircle2, 
  Circle, 
  Clock, 
  FileText, 
  Users, 
  DollarSign,
  Shield,
  TrendingUp,
  Volume2,
  VolumeX,
  ChevronDown,
  ClipboardCheck,
  AlertTriangle,
  Award,
  Lock,
  Handshake,
  RotateCcw,
  Wallet
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { CollapsiblePageSection } from "@/components/CollapsiblePageSection";
import { FeatureGate } from "@/components/FeatureGate";
import { AuditScenarios } from "@/components/agency-lifecycle/AuditScenarios";
import { NetworkingResources } from "@/components/agency-lifecycle/NetworkingResources";
import { LifecycleReportPDF } from "@/components/agency-lifecycle/LifecycleReportPDF";
import { CycleScenariosPanel } from "@/components/agency-lifecycle/CycleScenariosPanel";
import { AssessmentResultsReport } from "@/components/agency-lifecycle/AssessmentResultsReport";
import { ComplianceReminderSetup } from "@/components/agency-lifecycle/ComplianceReminderSetup";
import { PitstopMeetingAgenda } from "@/components/agency-lifecycle/PitstopMeetingAgenda";
import { ClientAcquisitionSection } from "@/components/agency-lifecycle/ClientAcquisitionSection";
import { StaffRetentionDashboard } from "@/components/agency-lifecycle/StaffRetentionDashboard";
import { RevenueForecastingDashboard } from "@/components/agency-lifecycle/RevenueForecastingDashboard";
import { MobileClockInPlaceholder } from "@/components/agency-lifecycle/MobileClockInPlaceholder";
import { MCOClaimSubmissionPlaceholder } from "@/components/agency-lifecycle/MCOClaimSubmissionPlaceholder";
import { FamilyPortalPlaceholder } from "@/components/agency-lifecycle/FamilyPortalPlaceholder";
import { PayrollIntegrationPlaceholder } from "@/components/agency-lifecycle/PayrollIntegrationPlaceholder";
import { FinancialStewardshipSustaining } from "@/components/agency-lifecycle/FinancialStewardshipSustaining";
import { getDemoChecklistForProvider, getDemoAssessmentForProvider } from "@/data/providerSpecificDemoData";

import { CYCLE_SCENARIOS_DATA } from "@/data/sustainingCycleScenariosData";
import { getAssessmentQuestionsForProvider } from "@/data/providerSpecificAssessment";
import { getTimelineCyclesForProvider, TimelineCycle as ProviderTimelineCycle } from "@/data/providerSpecificTimelineCycles";
import { PROVIDER_PITFALLS } from "@/data/providerSpecificFinancialData";
import { createNaturalUtterance, waitForVoices, addNaturalPauses } from "@/lib/speechUtils";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useSubscription } from "@/hooks/useSubscription";
import { useDemo } from "@/contexts/DemoContext";
import { useOperationsAssessment } from "@/hooks/useOperationsAssessment";
import { useLifecycleProgress, updateStreakOnActivity, syncStreakToDatabase } from "@/hooks/useLifecycleProgress";
import { useAuth } from "@/hooks/useAuth";
import { useProviderSelection } from "@/contexts/ProviderSelectionContext";
import { ProviderSelector } from "@/components/agency-lifecycle/ProviderSelector";
import { HCBSEcosystemExplainer } from "@/components/agency-lifecycle/HCBSEcosystemExplainer";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";

interface ChecklistItem {
  id: string;
  label: string;
  description?: string;
  critical?: boolean;
}

interface TimelineCycle {
  id: string;
  title: string;
  icon: React.ReactNode;
  description: string;
  checklist: ChecklistItem[];
  audioScript: string;
}

const SUSTAINING_CYCLES: TimelineCycle[] = [
  {
    id: "daily",
    title: "Daily Operations",
    icon: <Clock className="w-5 h-5" />,
    description: "Essential tasks to maintain service quality and compliance every day",
    audioScript: "Daily operations form the backbone of your agency. Focus on staff scheduling, service documentation, medication administration tracking, and incident monitoring. Consistent daily habits prevent compliance gaps from accumulating.",
    checklist: [
      { id: "daily-1", label: "Review staff schedule and coverage", description: "Ensure all shifts are covered and ratios met" },
      { id: "daily-2", label: "Monitor service documentation completion", description: "Check DSP notes are entered same-day" },
      { id: "daily-3", label: "Verify medication administration logs", description: "Confirm all MAR entries are complete", critical: true },
      { id: "daily-4", label: "Review incident reports", description: "Address any MUIs or unusual incidents immediately", critical: true },
      { id: "daily-5", label: "Check individual attendance and billing", description: "Verify services match scheduled hours" },
      { id: "daily-6", label: "Monitor vehicle and transportation logs", description: "Ensure driver logs are current" },
    ],
  },
  {
    id: "weekly",
    title: "Weekly Reviews",
    icon: <Calendar className="w-5 h-5" />,
    description: "Regular check-ins to catch issues before they become problems",
    audioScript: "Weekly reviews help you stay ahead of compliance issues. Hold brief team huddles, review training expirations, audit a sample of documentation, and address any open action items from the previous week.",
    checklist: [
      { id: "weekly-1", label: "Conduct team huddle or staff meeting", description: "Review priorities and address concerns" },
      { id: "weekly-2", label: "Review upcoming training expirations", description: "Schedule renewals at least 30 days out" },
      { id: "weekly-3", label: "Audit sample of service documentation", description: "Spot-check 2-3 individual files" },
      { id: "weekly-4", label: "Review and close open action items", description: "Follow up on pending corrections" },
      { id: "weekly-5", label: "Check payroll accuracy", description: "Verify hours against schedules" },
      { id: "weekly-6", label: "Review individual progress notes", description: "Ensure ISP goals are being addressed" },
    ],
  },
  {
    id: "monthly",
    title: "Monthly Cycles",
    icon: <FileText className="w-5 h-5" />,
    description: "Billing, training tracking, and compliance monitoring",
    audioScript: "Monthly cycles focus on financial health and compliance tracking. Submit billing on time, reconcile payments, complete required trainings, and review your compliance dashboard for any gaps that need attention.",
    checklist: [
      { id: "monthly-1", label: "Submit billing to County Board/MCOs", description: "Meet all submission deadlines", critical: true },
      { id: "monthly-2", label: "Reconcile payments received", description: "Match payments to submitted claims" },
      { id: "monthly-3", label: "Review staff training compliance", description: "Address any overdue certifications" },
      { id: "monthly-4", label: "Conduct fire drill and document", description: "Required monthly at residential sites", critical: true },
      { id: "monthly-5", label: "Review budget vs actual expenses", description: "Track financial health metrics" },
      { id: "monthly-6", label: "Update staff performance notes", description: "Document coaching and recognition" },
      { id: "monthly-7", label: "Review MUI trends and patterns", description: "Identify systemic issues early" },
    ],
  },
  {
    id: "quarterly",
    title: "Quarterly Reviews",
    icon: <TrendingUp className="w-5 h-5" />,
    description: "Quality assurance, financial health, and staff development",
    audioScript: "Quarterly reviews provide strategic oversight. Conduct comprehensive file audits, review your quality improvement plan, assess staff development needs, and evaluate your financial position. This is also a good time to assess individual outcomes.",
    checklist: [
      { id: "quarterly-1", label: "Conduct comprehensive file audits", description: "Review all individual files for completeness" },
      { id: "quarterly-2", label: "Update Quality Improvement Plan", description: "Document progress on QI initiatives" },
      { id: "quarterly-3", label: "Review ISP outcomes and progress", description: "Assess if individuals are meeting goals", critical: true },
      { id: "quarterly-4", label: "Staff performance reviews", description: "Formal feedback and development planning" },
      { id: "quarterly-5", label: "Financial health assessment", description: "Review revenue, expenses, and cash flow" },
      { id: "quarterly-6", label: "Emergency preparedness review", description: "Update emergency plans and contacts" },
      { id: "quarterly-7", label: "Vehicle maintenance review", description: "Ensure all vehicles meet safety standards" },
    ],
  },
  {
    id: "annual",
    title: "Annual Requirements",
    icon: <Award className="w-5 h-5" />,
    description: "Certifications, audits, strategic planning, and renewals",
    audioScript: "Annual requirements are critical compliance milestones. Renew all certifications before expiration, complete required audits, update your strategic plan, and prepare for site surveys. Missing annual deadlines can jeopardize your certification.",
    checklist: [
      { id: "annual-1", label: "Renew DODD provider certification", description: "Submit 90 days before expiration", critical: true },
      { id: "annual-2", label: "Complete annual staff evaluations", description: "Document all DSP performance reviews" },
      { id: "annual-3", label: "Update policies and procedures", description: "Review and revise as needed" },
      { id: "annual-4", label: "Renew liability insurance", description: "Verify coverage meets requirements", critical: true },
      { id: "annual-5", label: "Complete individual satisfaction surveys", description: "Required for accreditation" },
      { id: "annual-6", label: "Strategic planning session", description: "Set goals for coming year" },
      { id: "annual-7", label: "Review and update job descriptions", description: "Ensure alignment with current roles" },
      { id: "annual-8", label: "Background check renewals", description: "Verify all staff are current" },
    ],
  },
];

const ASSESSMENT_QUESTIONS = [
  {
    id: "q1",
    question: "How often do you review service documentation for completeness?",
    options: [
      { label: "Daily", score: 3 },
      { label: "Weekly", score: 2 },
      { label: "Monthly", score: 1 },
      { label: "Rarely", score: 0 },
    ],
  },
  {
    id: "q2",
    question: "Do you have a system for tracking training expirations?",
    options: [
      { label: "Yes, automated alerts", score: 3 },
      { label: "Yes, manual tracking", score: 2 },
      { label: "Somewhat", score: 1 },
      { label: "No system", score: 0 },
    ],
  },
  {
    id: "q3",
    question: "How prepared are you for an unannounced site visit?",
    options: [
      { label: "Always ready", score: 3 },
      { label: "Mostly ready", score: 2 },
      { label: "Would need time", score: 1 },
      { label: "Not prepared", score: 0 },
    ],
  },
  {
    id: "q4",
    question: "How do you handle MUI reporting?",
    options: [
      { label: "Immediate & documented", score: 3 },
      { label: "Same-day reporting", score: 2 },
      { label: "Within timeframe", score: 1 },
      { label: "Inconsistent", score: 0 },
    ],
  },
  {
    id: "q5",
    question: "How current are your ISP documents?",
    options: [
      { label: "Always current", score: 3 },
      { label: "Mostly current", score: 2 },
      { label: "Some outdated", score: 1 },
      { label: "Many outdated", score: 0 },
    ],
  },
  {
    id: "q6",
    question: "How do you verify staff-to-individual ratios?",
    options: [
      { label: "Real-time tracking", score: 3 },
      { label: "Daily verification", score: 2 },
      { label: "Periodic checks", score: 1 },
      { label: "No formal process", score: 0 },
    ],
  },
  {
    id: "q7",
    question: "How do you handle medication administration records (MAR)?",
    options: [
      { label: "Electronic, real-time", score: 3 },
      { label: "Paper, same-day", score: 2 },
      { label: "Completed later", score: 1 },
      { label: "Often delayed", score: 0 },
    ],
  },
  {
    id: "q8",
    question: "How do you track and address individual rights restrictions?",
    options: [
      { label: "Formal committee review", score: 3 },
      { label: "Documented process", score: 2 },
      { label: "Informal tracking", score: 1 },
      { label: "No formal process", score: 0 },
    ],
  },
  {
    id: "q9",
    question: "How do you ensure billing documentation matches services provided?",
    options: [
      { label: "Daily reconciliation", score: 3 },
      { label: "Weekly review", score: 2 },
      { label: "Monthly audit", score: 1 },
      { label: "Rarely verified", score: 0 },
    ],
  },
  {
    id: "q10",
    question: "How do you conduct internal quality assurance reviews?",
    options: [
      { label: "Scheduled & documented", score: 3 },
      { label: "Regular but informal", score: 2 },
      { label: "Occasional", score: 1 },
      { label: "None conducted", score: 0 },
    ],
  },
];

// Demo data is now provider-specific - imported from providerSpecificDemoData.ts

export default function SustainingAgencyPage() {
  const { hasFeatureAccess, tier } = useSubscription();
  const { isDemoMode: isDemo } = useDemo();
  const { user } = useAuth();
  const { selectedProvider, getProviderInfo } = useProviderSelection();
  const providerInfo = selectedProvider ? getProviderInfo(selectedProvider) : null;
  const { savedResult, isLoading: isLoadingAssessment, isSaving, saveResult, clearResult, isCompleted } = useOperationsAssessment();
  const { loadProgress, saveProgress, isAuthenticated } = useLifecycleProgress("sustaining-checklist");
  
  // Get provider-specific assessment questions
  const assessmentQuestions = useMemo(() => {
    return getAssessmentQuestionsForProvider(selectedProvider);
  }, [selectedProvider]);

  // Get provider-specific timeline cycles
  const providerTimelineCycles = useMemo(() => {
    return getTimelineCyclesForProvider(selectedProvider);
  }, [selectedProvider]);

  // Get provider-specific pitfalls
  const providerPitfalls = useMemo(() => {
    if (!selectedProvider) return null;
    return PROVIDER_PITFALLS[selectedProvider] || null;
  }, [selectedProvider]);
  
  const [completedItems, setCompletedItems] = useState<Set<string>>(new Set());
  const [isLoadingChecklist, setIsLoadingChecklist] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentAudio, setCurrentAudio] = useState<string | null>(null);
  const [assessmentAnswers, setAssessmentAnswers] = useState<Record<string, number>>({});
  const [showAssessment, setShowAssessment] = useState(false);
  const [isAssessmentTTSSpeaking, setIsAssessmentTTSSpeaking] = useState(false);
  const [isRetaking, setIsRetaking] = useState(false);
  const [isDemoInstructionSpeaking, setIsDemoInstructionSpeaking] = useState(false);

  const DEMO_INSTRUCTION_TTS_SCRIPT = `Welcome to Sustaining Your Agency. This page helps you manage operational rhythms for long-term compliance success.

To see sample data and explore all features, activate Demo Mode by clicking the flask icon in the top header. Look for the chemistry flask icon next to the menu. When Demo Mode is active, the banner turns green and you'll see pre-populated checklists, assessment results, and operational scenarios.

In Demo Mode, you can explore the Operations Readiness Assessment to see how it generates personalized recommendations. You'll see sample checklist progress for Daily, Weekly, Monthly, Quarterly, and Annual operational cycles. The Financial Stewardship section shows sample revenue tracking, and Client Acquisition displays marketplace data.

To exit Demo Mode, simply click the X button on the green demo banner. Your real data will remain untouched. Demo Mode is perfect for training staff or exploring the platform before entering your own information.`;

  const speakDemoInstruction = async () => {
    if (!window.speechSynthesis) {
      toast.error("Text-to-speech not supported");
      return;
    }

    if (isDemoInstructionSpeaking) {
      window.speechSynthesis.cancel();
      setIsDemoInstructionSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    await waitForVoices();

    const text = addNaturalPauses(DEMO_INSTRUCTION_TTS_SCRIPT);
    const utterance = createNaturalUtterance(text);

    utterance.onstart = () => setIsDemoInstructionSpeaking(true);
    utterance.onend = () => setIsDemoInstructionSpeaking(false);
    utterance.onerror = () => setIsDemoInstructionSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const ASSESSMENT_TTS_SCRIPT = `Welcome to the Operations Readiness Assessment. This 10-question evaluation measures your agency's operational maturity across critical compliance areas.

Why take this assessment? This tool helps you identify gaps before they become citations. DODD site surveys often focus on these exact areas: documentation practices, MUI reporting, ISP currency, medication administration, and quality assurance systems. By honestly assessing your current state, you can prioritize improvements that matter most.

What the report includes: After completing all 10 questions, you'll receive a comprehensive report featuring your overall score and letter grade from A through D. The report identifies high-priority and medium-priority areas needing immediate attention. Each recommendation includes the specific issue found, a recommended action step, and a timeline for completion. You'll also see which areas are already strong.

How to use your report: Start with high-priority items marked in red. These are compliance risks that could result in citations. Use the Print or Save PDF buttons to share with your leadership team. Revisit the assessment monthly to track improvement. The recommendations link directly to the compliance checklists below, so you can take action immediately.

Remember: an honest self-assessment is your first line of defense against compliance issues. Answer based on your current reality, not your aspirations.`;

  const speakAssessmentGuidance = async () => {
    if (!window.speechSynthesis) {
      toast.error("Text-to-speech not supported");
      return;
    }

    if (isAssessmentTTSSpeaking) {
      window.speechSynthesis.cancel();
      setIsAssessmentTTSSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    await waitForVoices();

    const text = addNaturalPauses(ASSESSMENT_TTS_SCRIPT);
    const utterance = createNaturalUtterance(text);

    utterance.onstart = () => setIsAssessmentTTSSpeaking(true);
    utterance.onend = () => setIsAssessmentTTSSpeaking(false);
    utterance.onerror = () => setIsAssessmentTTSSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  // Load saved assessment from database when available
  useEffect(() => {
    if (savedResult && !isRetaking) {
      setAssessmentAnswers(savedResult.answers);
    }
  }, [savedResult, isRetaking]);

  // Get provider-specific demo data
  const demoChecklistItems = useMemo(() => getDemoChecklistForProvider(selectedProvider), [selectedProvider]);
  const demoAssessmentAnswers = useMemo(() => getDemoAssessmentForProvider(selectedProvider), [selectedProvider]);

  // Load checklist from database or localStorage on mount
  useEffect(() => {
    if (isDemo) {
      setCompletedItems(new Set(demoChecklistItems));
      setAssessmentAnswers(demoAssessmentAnswers);
      setShowAssessment(true);
      setIsLoadingChecklist(false);
    } else {
      loadProgress().then((items) => {
        if (Array.isArray(items)) {
          setCompletedItems(new Set(items));
        }
        setIsLoadingChecklist(false);
      });
    }
  }, [isDemo, loadProgress, demoChecklistItems, demoAssessmentAnswers]);

  // Update demo data when provider changes in demo mode
  useEffect(() => {
    if (isDemo && selectedProvider) {
      setCompletedItems(new Set(demoChecklistItems));
      setAssessmentAnswers(demoAssessmentAnswers);
    }
  }, [selectedProvider, isDemo, demoChecklistItems, demoAssessmentAnswers]);

  // Save checklist to database and localStorage when changed
  useEffect(() => {
    if (!isDemo && !isLoadingChecklist) {
      saveProgress([...completedItems]);
    }
  }, [completedItems, isDemo, isLoadingChecklist, saveProgress]);

  // Sync streak to database when user is authenticated
  useEffect(() => {
    if (user?.id && completedItems.size > 0) {
      syncStreakToDatabase(user.id);
    }
  }, [user?.id, completedItems.size]);

  const hasMonthly = hasFeatureAccess("sustaining_monthly");
  const hasQuarterlyAnnual = hasFeatureAccess("sustaining_quarterly_annual");
  const hasWeeklyHuddle = hasFeatureAccess("sustaining_weekly_huddle");
  const hasReminderSetup = hasFeatureAccess("sustaining_reminder_setup");
  const hasAuditScenarios = hasFeatureAccess("sustaining_audit_scenarios");
  const hasPdfExport = hasFeatureAccess("sustaining_pdf_export");

  const toggleItem = (itemId: string) => {
    setCompletedItems(prev => {
      const next = new Set(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
        // Update streak when completing an item
        updateStreakOnActivity();
      }
      return next;
    });
  };

  const getProgress = (cycle: TimelineCycle) => {
    const completed = cycle.checklist.filter(item => completedItems.has(item.id)).length;
    return Math.round((completed / cycle.checklist.length) * 100);
  };

  const speakCycleGuidance = async (cycle: TimelineCycle) => {
    if (!window.speechSynthesis) {
      toast.error("Text-to-speech not supported");
      return;
    }

    if (isSpeaking && currentAudio === cycle.id) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setCurrentAudio(null);
      return;
    }

    window.speechSynthesis.cancel();
    await waitForVoices();

    const text = addNaturalPauses(cycle.audioScript);
    const utterance = createNaturalUtterance(text);

    utterance.onstart = () => {
      setIsSpeaking(true);
      setCurrentAudio(cycle.id);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setCurrentAudio(null);
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
      setCurrentAudio(null);
    };

    window.speechSynthesis.speak(utterance);
  };

  const calculateAssessmentScore = () => {
    const totalScore = Object.values(assessmentAnswers).reduce((a, b) => a + b, 0);
    const maxScore = assessmentQuestions.length * 3;
    return Math.round((totalScore / maxScore) * 100);
  };

  const getAssessmentGrade = (score: number) => {
    if (score >= 90) return { grade: "A", label: "Excellent", color: "text-emerald-500" };
    if (score >= 75) return { grade: "B", label: "Good", color: "text-green-500" };
    if (score >= 60) return { grade: "C", label: "Needs Improvement", color: "text-yellow-500" };
    return { grade: "D", label: "At Risk", color: "text-red-500" };
  };

  const totalItems = SUSTAINING_CYCLES.reduce((acc, cycle) => acc + cycle.checklist.length, 0);
  const totalCompleted = completedItems.size;
  const overallProgress = Math.round((totalCompleted / totalItems) * 100);

  // Calculate cycle progress for gamification
  const cycleProgress = useMemo(() => {
    const progress: Record<string, number> = {};
    SUSTAINING_CYCLES.forEach(cycle => {
      progress[cycle.id] = cycle.checklist.filter(item => completedItems.has(item.id)).length;
    });
    return progress;
  }, [completedItems]);

  // Prepare data for PDF report
  const reportCycleData = useMemo(() => {
    return SUSTAINING_CYCLES.map(cycle => ({
      id: cycle.id,
      title: cycle.title,
      completed: cycle.checklist.filter(item => completedItems.has(item.id)).length,
      total: cycle.checklist.length,
      criticalCompleted: cycle.checklist.filter(item => item.critical && completedItems.has(item.id)).length,
      criticalTotal: cycle.checklist.filter(item => item.critical).length,
    }));
  }, [completedItems]);

  return (
    <>
      <Helmet>
        <title>Sustaining Your Agency | FocusOS</title>
        <meta name="description" content="Operational timelines and checklists for running a successful DD agency in Ohio" />
      </Helmet>

      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-primary/10 via-background to-accent/10 border-b border-border/50">
          <div className="container max-w-6xl mx-auto px-4 py-8 md:py-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                    <BarChart3 className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">
                        Sustaining Your Agency
                      </h1>
                      {isDemo && <DemoDataBadge />}
                    </div>
                    <p className="text-muted-foreground">
                      Operational rhythms for long-term compliance success
                    </p>
                    {/* Action buttons row - aligned horizontally */}
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      {/* Demo Mode TTS Instruction - shows when NOT in demo mode */}
                      {!isDemo && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={speakDemoInstruction}
                              className="gap-1.5 text-xs"
                            >
                              {isDemoInstructionSpeaking ? (
                                <>
                                  <VolumeX className="w-3.5 h-3.5" />
                                  <span className="hidden sm:inline">Stop</span>
                                </>
                              ) : (
                                <>
                                  <Volume2 className="w-3.5 h-3.5" />
                                  <span className="hidden sm:inline">Overview</span>
                                  <span className="sm:hidden">Overview</span>
                                </>
                              )}
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            {isDemoInstructionSpeaking 
                              ? "Click to stop audio" 
                              : "Listen to instructions on activating Demo Mode"}
                          </TooltipContent>
                        </Tooltip>
                      )}
                      
                      {/* Export Button - Professional+ */}
                      {hasPdfExport ? (
                        <LifecycleReportPDF
                          reportType="sustaining"
                          cycleData={reportCycleData}
                          totalPoints={Object.values(cycleProgress).reduce((sum, val) => sum + val * 15, 0)}
                          currentMilestone="Operations Progress"
                          streakDays={parseInt(localStorage.getItem("lifecycle-streak") || "0")}
                          assessmentScore={Object.keys(assessmentAnswers).length === assessmentQuestions.length ? calculateAssessmentScore() : undefined}
                        />
                      ) : (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button variant="outline" size="sm" disabled className="gap-1.5 text-xs opacity-60">
                              <Lock className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">Export Report</span>
                              <span className="sm:hidden">Export</span>
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Upgrade to Professional to export reports</TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Demo Mode Activation Tip */}
        <div className="container max-w-6xl mx-auto px-4 pt-6">
          <DemoModeActivationTip 
            description="sample operational checklists, assessment results, and agency scenarios"
            onTTSClick={speakDemoInstruction}
            isTTSSpeaking={isDemoInstructionSpeaking}
          />
        </div>

        {/* Main Content */}
        <div className="container max-w-6xl mx-auto px-4 py-8 space-y-6">
          {/* Provider Type Filter */}
          <ProviderSelector />
          
          {/* HCBS Ecosystem Explainer */}
          <HCBSEcosystemExplainer />
          
          {/* Quick Assessment */}
          <Card className={isCompleted && !isRetaking ? "border-green-500/30" : ""}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-col gap-3 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="flex items-center gap-2 text-base sm:text-lg flex-wrap">
                      <ClipboardCheck className="w-4 h-4 sm:w-5 sm:h-5 text-primary shrink-0" />
                      <span className="leading-tight">
                        <span className="sm:hidden">Assessment</span>
                        <span className="hidden sm:inline">Operations Readiness Assessment</span>
                      </span>
                      {providerInfo && (
                        <Badge variant="outline" className={cn("text-xs", providerInfo.color, providerInfo.bgColor)}>
                          {providerInfo.shortLabel}
                        </Badge>
                      )}
                    </CardTitle>
                    {isCompleted && !isRetaking && savedResult && (
                      <div className="flex items-center gap-1 sm:gap-2 flex-wrap shrink-0">
                        <Badge className="bg-green-500 text-white gap-1 text-[10px] sm:text-xs">
                          <CheckCircle2 className="w-3 h-3" />
                          <span className="hidden sm:inline">Done:</span> {savedResult.score}%
                        </Badge>
                        <Badge variant="secondary" className="bg-amber-500/20 text-amber-600 border-amber-500/30 text-[10px] sm:text-xs">
                          +250 pts
                        </Badge>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap justify-start">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={speakAssessmentGuidance}
                          className="gap-1 text-xs px-2 sm:px-3"
                        >
                          {isAssessmentTTSSpeaking ? (
                            <>
                              <VolumeX className="w-4 h-4" />
                              <span className="hidden sm:inline">Stop</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-4 h-4" />
                              <span className="hidden sm:inline">Instructions</span>
                            </>
                          )}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Listen to assessment instructions and how to use the report</TooltipContent>
                    </Tooltip>
                    {isCompleted && !isRetaking && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setIsRetaking(true);
                              setAssessmentAnswers({});
                              setShowAssessment(true);
                            }}
                            className="gap-1 text-xs px-2 sm:px-3"
                          >
                            <RotateCcw className="w-4 h-4" />
                            <span className="hidden sm:inline">Retake</span>
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Retake assessment</TooltipContent>
                      </Tooltip>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowAssessment(!showAssessment)}
                      className="gap-1 text-xs px-2 sm:px-3"
                    >
                      <span className="hidden sm:inline">{showAssessment ? "Hide" : isCompleted && !isRetaking ? "View Results" : "Take Assessment"}</span>
                      <span className="sm:hidden">{showAssessment ? "Hide" : isCompleted && !isRetaking ? "View" : "Start"}</span>
                    </Button>
                  </div>
                </div>
                <button
                  onClick={() => setShowAssessment(!showAssessment)}
                  className="shrink-0 p-2 hover:bg-muted/50 rounded-lg transition-colors"
                >
                  <ChevronDown className={cn("w-5 h-5 md:w-6 md:h-6 text-muted-foreground transition-transform", showAssessment && "rotate-180")} />
                </button>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground mt-2">
                {isCompleted && !isRetaking 
                  ? `Last completed on ${new Date(savedResult?.completed_at || '').toLocaleDateString()}. Your results have been saved.`
                  : "Evaluate your agency's operational compliance across 10 key areas."
                }
              </p>
            </CardHeader>
            {showAssessment && (
              <CardContent className="space-y-6">
                {isLoadingAssessment ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : (
                  <>
                    {assessmentQuestions.map((q, idx) => (
                      <div key={q.id} className="space-y-3">
                        <p className="font-medium">
                          {idx + 1}. {q.question}
                        </p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                          {q.options.map((opt) => (
                            <Button
                              key={opt.label}
                              variant={assessmentAnswers[q.id] === opt.score ? "default" : "outline"}
                              size="sm"
                              className="justify-start h-auto py-2 px-3 text-left whitespace-normal"
                              onClick={() => setAssessmentAnswers(prev => ({ ...prev, [q.id]: opt.score }))}
                            >
                              {opt.label}
                            </Button>
                          ))}
                        </div>
                      </div>
                    ))}

                    {Object.keys(assessmentAnswers).length === assessmentQuestions.length && (
                      <AssessmentResultsReport
                        questions={assessmentQuestions}
                        answers={assessmentAnswers}
                        score={calculateAssessmentScore()}
                        grade={getAssessmentGrade(calculateAssessmentScore())}
                        showSaveButton={!isCompleted || isRetaking}
                        isSaving={isSaving}
                        onSave={async () => {
                          const score = calculateAssessmentScore();
                          const grade = getAssessmentGrade(score);
                          const success = await saveResult(assessmentAnswers, score, grade);
                          if (success) {
                            setIsRetaking(false);
                          }
                          return success;
                        }}
                      />
                    )}
                  </>
                )}
              </CardContent>
            )}
          </Card>

          {/* Financial Stewardship - Ongoing Management (before clients - financial health enables sustainable growth) */}
          <CollapsiblePageSection
            title="Financial Stewardship"
            description="Monitor cash flow, margins, and financial health metrics"
            icon={<Wallet className="w-5 h-5 text-emerald-500" />}
            defaultOpen={false}
            headerExtra={providerInfo && (
              <Badge variant="outline" className={cn("text-xs", providerInfo.color, providerInfo.bgColor)}>
                {providerInfo.shortLabel}
              </Badge>
            )}
          >
            <div className="px-4 md:px-8">
              <FinancialStewardshipSustaining />
            </div>
          </CollapsiblePageSection>

          {/* Getting & Retaining Clients - Revenue Foundation */}
          <ClientAcquisitionSection mode="sustaining" />

          {/* Timeline Cycles Section */}
          <CollapsiblePageSection
            title="Timeline Cycles"
            description="Daily, Weekly, Monthly, Quarterly, and Annual operational cycles to keep your agency running smoothly"
            icon={<Calendar className="w-5 h-5 text-primary" />}
            defaultOpen={false}
            headerExtra={providerInfo && (
              <Badge variant="outline" className={cn("text-xs", providerInfo.color, providerInfo.bgColor)}>
                {providerInfo.shortLabel}
              </Badge>
            )}
          >
            <div className="px-4 md:px-8 space-y-4">
              {SUSTAINING_CYCLES.map((cycle, index) => {
                const isMonthly = cycle.id === "monthly";
                const isQuarterlyAnnual = ["quarterly", "annual"].includes(cycle.id);
                const isLocked = (isMonthly && !hasMonthly) || (isQuarterlyAnnual && !hasQuarterlyAnnual);
                const requiredTier = isMonthly ? "Starter+" : "Growth+";
                const featureKey = isMonthly ? "sustaining_monthly" : "sustaining_quarterly_annual";
                
                // Get provider-specific tasks for this cycle frequency
                const providerCycle = providerTimelineCycles.find(
                  (pc) => pc.frequency === cycle.id
                );
                
                const cycleContent = (
                  <CollapsiblePageSection
                    key={cycle.id}
                    title={cycle.title}
                    description={cycle.description}
                    icon={cycle.icon}
                    defaultOpen={index === 0}
                    headerExtra={
                      <>
                        {isLocked && (
                          <Badge variant="secondary" className="text-xs gap-1 mr-2">
                            <Lock className="w-3 h-3" />
                            {requiredTier}
                          </Badge>
                        )}
                        {getProgress(cycle) === 100 ? (
                          <Badge className="bg-emerald-500 text-white gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            Done
                          </Badge>
                        ) : (
                          <Badge variant="secondary">{getProgress(cycle)}%</Badge>
                        )}
                      </>
                    }
                  >
                    {isLocked ? (
                      <div className="px-4 md:px-8">
                        <FeatureGate feature={featureKey} showUpgradePrompt={true}>
                          <div />
                        </FeatureGate>
                      </div>
                    ) : (
                      <div className="px-4 md:px-8 space-y-4">
                        {/* Provider-Specific Tasks */}
                        {providerCycle && providerInfo && (
                          <div className={cn("p-4 rounded-lg border-2", providerInfo.bgColor, `border-${providerInfo.color.replace('text-', '')}/30`)}>
                            <div className="flex items-center gap-2 mb-3">
                              <Badge variant="outline" className={cn("text-xs", providerInfo.color, providerInfo.bgColor)}>
                                {providerInfo.shortLabel}
                              </Badge>
                              <span className="text-sm font-medium">Key {providerCycle.label} Tasks</span>
                            </div>
                            <div className="grid gap-2">
                              {providerCycle.tasks.map((task) => (
                                <div 
                                  key={task.id}
                                  className="flex items-start gap-2 text-sm"
                                >
                                  {task.isCompliance ? (
                                    <Shield className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                                  ) : (
                                    <CheckCircle2 className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                                  )}
                                  <div>
                                    <span className="font-medium">{task.task}</span>
                                    {task.isCompliance && (
                                      <Badge variant="outline" className="ml-2 text-[10px] border-amber-500 text-amber-600">
                                        Compliance
                                      </Badge>
                                    )}
                                    <p className="text-muted-foreground text-xs">{task.description}</p>
                                    {task.tip && (
                                      <p className="text-xs text-primary mt-1">💡 {task.tip}</p>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Audio Guide */}
                        <div className="flex items-center gap-2">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => speakCycleGuidance(cycle)}
                                className="gap-2"
                              >
                                {isSpeaking && currentAudio === cycle.id ? (
                                  <>
                                    <VolumeX className="w-4 h-4" />
                                    Stop
                                  </>
                                ) : (
                                  <>
                                    <Volume2 className="w-4 h-4" />
                                    Listen to Guidance
                                  </>
                                )}
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Audio guidance for this section</TooltipContent>
                          </Tooltip>
                        </div>

                        {/* Scenarios & Key Points Panel */}
                        {CYCLE_SCENARIOS_DATA[cycle.id] && (
                          <CycleScenariosPanel 
                            cycleId={cycle.id} 
                            data={CYCLE_SCENARIOS_DATA[cycle.id]} 
                          />
                        )}

                        {/* Pitstop Meeting Agenda - Weekly Only - Growth+ */}
                        {cycle.id === "weekly" && (
                          <FeatureGate feature="sustaining_weekly_huddle" showUpgradePrompt={true}>
                            <PitstopMeetingAgenda />
                          </FeatureGate>
                        )}

                        {/* General Checklist */}
                        <div className="space-y-2">
                          <p className="text-sm font-medium text-muted-foreground">General Checklist</p>
                          <div className="grid gap-3">
                            {cycle.checklist.map((item) => (
                              <motion.div
                                key={item.id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className={cn(
                                  "flex items-start gap-3 p-3 rounded-lg border transition-colors",
                                  completedItems.has(item.id) 
                                    ? "bg-emerald-500/10 border-emerald-500/30" 
                                    : "bg-card border-border hover:bg-muted/50"
                                )}
                              >
                                <Checkbox
                                  id={item.id}
                                  checked={completedItems.has(item.id)}
                                  onCheckedChange={() => toggleItem(item.id)}
                                  className="mt-0.5"
                                />
                                <div className="flex-1 min-w-0">
                                  <label
                                    htmlFor={item.id}
                                    className={cn(
                                      "font-medium cursor-pointer flex items-center gap-2",
                                      completedItems.has(item.id) && "line-through text-muted-foreground"
                                    )}
                                  >
                                    {item.label}
                                    {item.critical && (
                                      <Badge variant="destructive" className="text-xs">Critical</Badge>
                                    )}
                                  </label>
                                  {item.description && (
                                    <p className="text-sm text-muted-foreground mt-0.5">
                                      {item.description}
                                    </p>
                                  )}
                                </div>
                                {completedItems.has(item.id) ? (
                                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                                ) : (
                                  <Circle className="w-5 h-5 text-muted-foreground/30 shrink-0" />
                                )}
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </CollapsiblePageSection>
                );
                
                return <div key={cycle.id}>{cycleContent}</div>;
              })}
            </div>
          </CollapsiblePageSection>

          {/* 4. PREPARE: Warning Indicators - Provider-Specific Pitfalls */}
          <Card className="border-amber-500/30 bg-amber-500/5">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-amber-600 flex-wrap">
                <AlertTriangle className="w-5 h-5" />
                Common Pitfalls to Avoid
                {providerInfo && (
                  <Badge variant="outline" className={cn("text-xs", providerInfo.color, providerInfo.bgColor)}>
                    {providerInfo.shortLabel}
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {providerPitfalls ? (
                <div className="space-y-3">
                  {providerPitfalls.pitfalls.map((pitfall) => (
                    <div 
                      key={pitfall.id}
                      className={cn(
                        "p-3 rounded-lg border",
                        pitfall.severity === "critical" && "border-red-500/30 bg-red-500/5",
                        pitfall.severity === "high" && "border-amber-500/30 bg-amber-500/5",
                        pitfall.severity === "medium" && "border-yellow-500/30 bg-yellow-500/5"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <span className="font-medium text-sm">{pitfall.title}</span>
                        <Badge 
                          variant="outline" 
                          className={cn(
                            "text-xs shrink-0",
                            pitfall.severity === "critical" && "border-red-500 text-red-600",
                            pitfall.severity === "high" && "border-amber-500 text-amber-600",
                            pitfall.severity === "medium" && "border-yellow-500 text-yellow-600"
                          )}
                        >
                          {pitfall.severity}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{pitfall.description}</p>
                      <div className="text-xs space-y-1">
                        <p><span className="font-medium text-red-600">Impact:</span> {pitfall.impact}</p>
                        <p><span className="font-medium text-emerald-600">Avoid:</span> {pitfall.avoidance}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <span className="text-amber-500">•</span>
                    <span>Letting training certifications lapse - set reminders 60 days before expiration</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-amber-500">•</span>
                    <span>Documentation backlogs - same-day documentation prevents compliance gaps</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-amber-500">•</span>
                    <span>MUI reporting delays - must report within required timeframes</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-amber-500">•</span>
                    <span>Billing submission delays - late submissions risk payment denials</span>
                  </li>
                </ul>
              )}
              
              {/* Reminder Setup Link - Growth+ */}
              <div className="pt-2 border-t border-amber-500/20">
                <p className="text-sm text-muted-foreground mb-2">
                  Avoid these pitfalls with proactive deadline management:
                </p>
                <FeatureGate feature="sustaining_reminder_setup" showUpgradePrompt={true}>
                  <ComplianceReminderSetup />
                </FeatureGate>
              </div>
            </CardContent>
          </Card>

          {/* Audit Scenarios Section */}
          <CollapsiblePageSection
            title="Audit Preparation Scenarios"
            description="Learn from realistic audit scenarios with TTS guidance"
            icon={<Shield className="w-5 h-5" />}
            defaultOpen={false}
            headerExtra={
              <div className="flex items-center gap-2">
                {providerInfo && (
                  <Badge variant="outline" className={cn("text-xs", providerInfo.color, providerInfo.bgColor)}>
                    {providerInfo.shortLabel}
                  </Badge>
                )}
                {!hasAuditScenarios && (
                  <Badge variant="secondary" className="text-xs gap-1">
                    <Lock className="w-3 h-3" />
                    Pro+
                  </Badge>
                )}
              </div>
            }
          >
            <div className="px-4 md:px-8">
              <FeatureGate feature="sustaining_audit_scenarios" showUpgradePrompt={true}>
                <AuditScenarios isDemo={isDemo} />
              </FeatureGate>
            </div>
          </CollapsiblePageSection>

          {/* Management Tools Section */}
          <CollapsiblePageSection
            title="Operations & Management Tools"
            description="Advanced tools for staff, billing, and family engagement"
            icon={<Users className="w-5 h-5" />}
            defaultOpen={false}
            headerExtra={providerInfo && (
              <Badge variant="outline" className={cn("text-xs", providerInfo.color, providerInfo.bgColor)}>
                {providerInfo.shortLabel}
              </Badge>
            )}
          >
            <div className="px-4 md:px-8 space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <StaffRetentionDashboard />
                <RevenueForecastingDashboard />
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                <MobileClockInPlaceholder />
                <MCOClaimSubmissionPlaceholder />
                <FamilyPortalPlaceholder />
                <PayrollIntegrationPlaceholder />
              </div>
            </div>
          </CollapsiblePageSection>

          {/* Professional Networking & Memberships Section */}
          <CollapsiblePageSection
            title="Professional Networking & Memberships"
            description="Build relationships with key organizations in the DD community"
            icon={<Handshake className="w-5 h-5 text-primary" />}
            defaultOpen={false}
            headerExtra={providerInfo && (
              <Badge variant="outline" className={cn("text-xs", providerInfo.color, providerInfo.bgColor)}>
                {providerInfo.shortLabel}
              </Badge>
            )}
          >
            <div className="px-4 md:px-8">
              <NetworkingResources />
            </div>
          </CollapsiblePageSection>
        </div>
      </div>
    </>
  );
}
