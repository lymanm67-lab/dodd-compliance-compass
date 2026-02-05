import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Heart, 
  Users, 
  DollarSign, 
  FileText, 
  CheckCircle2, 
  Circle,
  Volume2,
  VolumeX,
  ChevronRight,
  Building2,
  Scale,
  Handshake,
  Clock,
  AlertTriangle,
  Shield,
  TrendingUp,
  UserCheck,
  Briefcase,
  Lock,
  ClipboardCheck,
  GraduationCap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { createNaturalUtterance, waitForVoices, addNaturalPauses } from "@/lib/speechUtils";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useSubscription } from "@/hooks/useSubscription";
import { useDemo } from "@/contexts/DemoContext";
import { useLifecycleProgress, updateStreakOnActivity, syncStreakToDatabase } from "@/hooks/useLifecycleProgress";
import { useAuth } from "@/hooks/useAuth";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { SuccessionAssessment } from "@/components/succession/SuccessionAssessment";
import { SuccessionScenarios } from "@/components/succession/SuccessionScenarios";
import { SuccessionForms } from "@/components/succession/SuccessionForms";
import { ValuationCalculator } from "@/components/succession/ValuationCalculator";
import { DueDiligenceSection } from "@/components/succession/DueDiligenceSection";
import { ValuationFactorsDropdown } from "@/components/succession/ValuationFactorsDropdown";
import { ExitModelsSection } from "@/components/succession/ExitModelsSection";
import { BuyerMarketplace } from "@/components/succession/BuyerMarketplace";
import { LegalDocumentTemplates } from "@/components/succession/LegalDocumentTemplates";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { CheckCircle, XCircle } from "lucide-react";

// Section-level TTS audio scripts
const SECTION_AUDIO_SCRIPTS = {
  assessment: "The Succession Readiness Assessment evaluates your agency's preparedness for transition. Answer questions about your operations, compliance, documentation, and leadership to receive a readiness grade. This helps identify areas needing attention before you can successfully transition, sell, or close your agency. Take your time and answer honestly for the most accurate assessment.",
  scenarios: "The Succession Scenarios section lets you practice real-world decision making through interactive quizzes. Work through challenging situations involving leadership transitions, compliance considerations, and stakeholder communication. Earn points for correct answers and test your readiness for actual succession events.",
  succession: "The Succession Timeline guides you through internal leadership transitions over 12 to 24 months. The three phases are: Assess and Plan, where you evaluate options and develop strategy. Prepare for Transition, where you strengthen operations and documentation. And Execute Transition, where you complete the transfer while maintaining service quality. Each phase includes critical tasks and checklists to keep you on track.",
  selling: "When selling your agency, preparation is key to maximizing value. DD provider agencies typically sell for 2 to 4 times annual EBITDA, depending on factors like compliance history, staff retention, contract diversity, and documentation quality. Use the valuation calculator to estimate your agency's worth, and review the due diligence checklist to prepare for buyer inquiries.",
  closing: "If you decide to close your agency, your primary obligation is ensuring continuity of care for all individuals served. Begin planning at least 90 days before your target date, notify DODD and County Boards immediately, and work closely with SSAs to transition individuals to other providers. The timeline covers decision and planning, individual transitions, and finalizing closure requirements.",
  forms: "The Forms and Templates section provides ready-to-use documents for succession planning. Access checklists, notification templates, transition planning forms, and other resources to streamline your exit process. Toggle Demo Mode to see examples with sample data filled in.",
};

interface TimelinePhase {
  id: string;
  title: string;
  timeframe: string;
  icon: React.ReactNode;
  description: string;
  tasks: {
    id: string;
    label: string;
    description?: string;
    critical?: boolean;
  }[];
  audioScript: string;
}

interface PhaseExamplesAndPitfalls {
  examples: string[];
  pitfalls: { title: string; description: string }[];
}

const PHASE_GUIDANCE: Record<string, PhaseExamplesAndPitfalls> = {
  assess: {
    examples: [
      "Owner began planning 18 months out, had time to improve financials before listing",
      "Professional valuation revealed real estate was undervalued, added $150K to sale price",
      "Early attorney consultation identified tax strategies saving 15% on capital gains",
      "Operations manual documentation made the agency more attractive to buyers",
    ],
    pitfalls: [
      { title: "Starting Too Late", description: "Rushed timelines force unfavorable terms and reduce negotiating power" },
      { title: "Skipping Professional Valuation", description: "DIY valuations often miss key factors, leaving money on the table" },
      { title: "Ignoring Tax Planning", description: "Last-minute sales miss opportunities for tax-efficient structuring" },
      { title: "Undocumented Processes", description: "Tribal knowledge in owner's head makes buyers nervous and reduces offers" },
    ],
  },
  prepare: {
    examples: [
      "Agency resolved 3-year-old citation 9 months before sale, removing major buyer concern",
      "Updated all policies to current OAC requirements, demonstrating proactive compliance culture",
      "Staff credential audit caught 4 expiring certifications, renewed before they became a problem",
      "Created detailed staff retention bonuses tied to successful transition, reducing turnover risk",
    ],
    pitfalls: [
      { title: "Delaying Compliance Resolution", description: "Open citations at time of sale dramatically reduce value or kill deals" },
      { title: "Outdated Documentation", description: "Policies dated 5+ years ago signal neglect and increase buyer due diligence concerns" },
      { title: "Credential Gaps", description: "Expired staff credentials are audit findings waiting to happen during transition" },
      { title: "Ignoring Staff Concerns", description: "Staff who feel uncertain will job hunt, causing turnover that hurts sale value" },
    ],
  },
  execute: {
    examples: [
      "DODD notified 90 days before transfer, certification transferred smoothly on schedule",
      "Joint announcement with buyer to County Boards maintained strong relationships",
      "Family letters explained transition benefits, resulting in zero complaints to DODD",
      "30-day overlap period allowed knowledge transfer without service disruption",
    ],
    pitfalls: [
      { title: "Late DODD Notification", description: "Missing the 60+ day notification requirement delays or voids the transfer" },
      { title: "Surprising County Boards", description: "County Boards learning from other sources damages relationships and future contracts" },
      { title: "Poor Family Communication", description: "Families left in the dark file complaints that complicate the transition" },
      { title: "Abrupt Handoffs", description: "No overlap period means critical knowledge walks out the door" },
    ],
  },
  decide: {
    examples: [
      "Provider gave DODD 120-day notice, allowing time for smooth individual transitions",
      "Early SSA coordination identified receiving providers before families were notified",
      "Comprehensive transition plan outlined every individual's needs and timeline",
      "Proactive lease termination negotiations avoided costly penalties",
    ],
    pitfalls: [
      { title: "Insufficient Notice", description: "90 days is minimum; less time creates chaos and regulatory problems" },
      { title: "Poor SSA Coordination", description: "Waiting until last minute to engage SSAs delays individual placements" },
      { title: "No Transition Plan", description: "Ad-hoc approaches leave individuals without proper receiving providers" },
      { title: "Ignoring Contract Obligations", description: "Early termination fees and notice requirements can be costly surprises" },
    ],
  },
  transition: {
    examples: [
      "Detailed transition packets prepared for each individual ensured nothing was missed",
      "Joint meetings with receiving providers, families, and SSAs built trust and reduced anxiety",
      "Medication transfer with full documentation chain prevented any gaps in care",
      "Comprehensive ISP summaries helped new providers hit the ground running",
    ],
    pitfalls: [
      { title: "Incomplete Records Transfer", description: "Missing documentation creates liability and care gaps for new providers" },
      { title: "Family Communication Gaps", description: "Families learning about changes secondhand erodes trust and creates complaints" },
      { title: "Rushed Transitions", description: "Individuals moved too quickly without proper preparation experience trauma" },
      { title: "Medication Errors", description: "Poor medication transfer documentation can result in dangerous gaps or duplications" },
    ],
  },
  finalize: {
    examples: [
      "All billing submitted 60 days before closure ensured full collection",
      "Staff received proper WARN Act notices and COBRA information on schedule",
      "Records archived digitally with clear 7-year retention plan satisfied audit requirements",
      "Final DODD notification completed with all documentation in order",
    ],
    pitfalls: [
      { title: "Missed Final Billing", description: "Rushing to close without submitting all claims leaves significant revenue uncollected" },
      { title: "Improper Staff Terminations", description: "WARN Act violations and improper final pay processing create legal liability" },
      { title: "Poor Record Retention", description: "Destroying or losing records before 7-year requirement creates future liability" },
      { title: "Incomplete DODD Closure", description: "Failing to properly surrender certification leaves regulatory loose ends" },
    ],
  },
};

const SUCCESSION_PHASES: TimelinePhase[] = [
  {
    id: "assess",
    title: "Assess & Plan",
    timeframe: "12-24 Months Before",
    icon: <Scale className="w-5 h-5" />,
    description: "Evaluate your options and develop a transition strategy",
    audioScript: "Begin your succession planning 12 to 24 months before your target exit date. Start by assessing your agency's value, documenting all processes, and identifying potential successors or buyers. This timeline gives you flexibility to maximize value and ensure a smooth transition.",
    tasks: [
      { id: "assess-1", label: "Determine exit timeline and goals", description: "Define your ideal outcome: sale, succession, or closure" },
      { id: "assess-2", label: "Get professional business valuation", description: "Understand your agency's market value", critical: true },
      { id: "assess-3", label: "Review all contracts and agreements", description: "County Board, MCO, leases, vendor contracts" },
      { id: "assess-4", label: "Document all operational processes", description: "Create comprehensive operations manual" },
      { id: "assess-5", label: "Assess leadership team readiness", description: "Identify potential internal successors" },
      { id: "assess-6", label: "Consult with attorney and accountant", description: "Understand legal and tax implications", critical: true },
    ],
  },
  {
    id: "prepare",
    title: "Prepare for Transition",
    timeframe: "6-12 Months Before",
    icon: <FileText className="w-5 h-5" />,
    description: "Strengthen operations and documentation for transfer",
    audioScript: "Six to twelve months out, focus on strengthening your agency's position. Clean up any compliance issues, ensure all documentation is current, and begin preparing staff for the transition. A well-documented agency commands a higher value and transfers more smoothly.",
    tasks: [
      { id: "prepare-1", label: "Resolve any open compliance issues", description: "Address citations, POCs, or audit findings", critical: true },
      { id: "prepare-2", label: "Update all policies and procedures", description: "Ensure documentation is current and complete" },
      { id: "prepare-3", label: "Verify all staff credentials are current", description: "Training, certifications, background checks" },
      { id: "prepare-4", label: "Organize financial records", description: "3+ years of clean financial statements" },
      { id: "prepare-5", label: "Create staff transition plan", description: "Retention strategies and communication plan" },
      { id: "prepare-6", label: "Identify key relationships to transfer", description: "County Board, SSA, family contacts" },
    ],
  },
  {
    id: "execute",
    title: "Execute Transition",
    timeframe: "0-6 Months",
    icon: <Handshake className="w-5 h-5" />,
    description: "Complete the transfer while maintaining service quality",
    audioScript: "During the final six months, execute your transition plan while maintaining service quality. Notify DODD and County Boards as required, transfer provider agreements, and ensure new ownership or leadership is fully prepared. Communication with families and staff is critical during this phase.",
    tasks: [
      { id: "execute-1", label: "Notify DODD of ownership/control change", description: "Required 60+ days before transfer", critical: true },
      { id: "execute-2", label: "Notify County Boards and SSAs", description: "Follow notification requirements in contracts" },
      { id: "execute-3", label: "Transfer provider certification", description: "Work with DODD on certification transfer", critical: true },
      { id: "execute-4", label: "Execute sale/transition agreement", description: "With legal counsel review" },
      { id: "execute-5", label: "Communicate with families/guardians", description: "Provide written notice of changes" },
      { id: "execute-6", label: "Staff communication and retention", description: "Clear messaging about their future" },
      { id: "execute-7", label: "Knowledge transfer to new leadership", description: "Comprehensive handoff meetings" },
    ],
  },
];

const CLOSING_PHASES: TimelinePhase[] = [
  {
    id: "decide",
    title: "Decision & Planning",
    timeframe: "90+ Days Before",
    icon: <Clock className="w-5 h-5" />,
    description: "Make the decision and begin closure planning",
    audioScript: "If you've decided to close your agency, begin planning at least 90 days before your target date. Notify DODD and County Boards immediately, and begin working with SSAs to transition individuals to other providers. Your primary obligation is ensuring continuity of care.",
    tasks: [
      { id: "close-1", label: "Submit written notice to DODD", description: "Required 90 days before closure", critical: true },
      { id: "close-2", label: "Notify County Boards in writing", description: "Per contract requirements", critical: true },
      { id: "close-3", label: "Meet with SSAs for transition planning", description: "Coordinate individual transitions" },
      { id: "close-4", label: "Create individual transition timeline", description: "Allow adequate time for each person" },
      { id: "close-5", label: "Review lease and contract terminations", description: "Understand your obligations" },
    ],
  },
  {
    id: "transition",
    title: "Individual Transitions",
    timeframe: "30-90 Days Before",
    icon: <Users className="w-5 h-5" />,
    description: "Ensure smooth transitions for all individuals served",
    audioScript: "Your top priority during closure is ensuring every individual has a smooth transition to a new provider. Work closely with SSAs, families, and receiving providers. Transfer all documentation and provide thorough handoffs to protect continuity of care.",
    tasks: [
      { id: "trans-1", label: "Coordinate with receiving providers", description: "Ensure smooth handoffs for each individual" },
      { id: "trans-2", label: "Complete transition documentation", description: "Transfer all individual records", critical: true },
      { id: "trans-3", label: "Conduct transition meetings", description: "With individuals, families, and new providers" },
      { id: "trans-4", label: "Transfer medications and supplies", description: "Document chain of custody" },
      { id: "trans-5", label: "Final ISP transition notes", description: "Comprehensive status on all goals" },
    ],
  },
  {
    id: "finalize",
    title: "Finalize Closure",
    timeframe: "Final 30 Days",
    icon: <Building2 className="w-5 h-5" />,
    description: "Complete all regulatory and business requirements",
    audioScript: "In the final 30 days, complete all regulatory requirements and wind down business operations. Submit final billing, handle staff separations properly, maintain required records, and formally notify DODD of closure completion.",
    tasks: [
      { id: "final-1", label: "Submit final billing", description: "All outstanding claims", critical: true },
      { id: "final-2", label: "Complete staff separations", description: "Final pay, COBRA, documentation" },
      { id: "final-3", label: "Archive records per requirements", description: "7+ year retention requirement", critical: true },
      { id: "final-4", label: "Return DODD certification", description: "Formal surrender of provider status" },
      { id: "final-5", label: "Cancel insurance policies", description: "After appropriate tail coverage" },
      { id: "final-6", label: "Final tax filings", description: "Work with accountant on requirements" },
    ],
  },
];

const SELLING_CHECKLIST = [
  { id: "sell-1", label: "Confidential Information Memorandum (CIM)", description: "Professional summary for potential buyers" },
  { id: "sell-2", label: "Financial statements (3 years)", description: "Audited or reviewed preferred" },
  { id: "sell-3", label: "Provider certification documentation", description: "Current certification and history" },
  { id: "sell-4", label: "Staff roster with credentials", description: "Tenure, certifications, roles" },
  { id: "sell-5", label: "Individual census and services", description: "Revenue by individual/service" },
  { id: "sell-6", label: "Contract summaries", description: "County Board, MCO, leases, vendors" },
  { id: "sell-7", label: "Compliance history", description: "Survey results, POCs, MUI summary" },
  { id: "sell-8", label: "Quality metrics", description: "Outcomes, satisfaction, retention" },
];

const DUE_DILIGENCE_EXAMPLES = {
  good: [
    "Organized digital records with clear folder structure by year and category",
    "All staff credentials current with 90+ days before expiration",
    "Clean survey history with no citations in past 3 years",
    "Consistent EBITDA margins above 15% year-over-year",
  ],
  bad: [
    "Scattered paper files mixed with digital documents across multiple locations",
    "Multiple staff with expired or expiring credentials within 30 days",
    "Recent citations or open Plans of Correction (POCs)",
    "Inconsistent financial records or commingled personal/business expenses",
  ],
};

const DUE_DILIGENCE_PITFALLS = [
  { title: "Incomplete Records", description: "Missing ISPs, incident reports, or training records create red flags and reduce value" },
  { title: "Unresolved Compliance Issues", description: "Open MUIs, citations, or POCs must be resolved before closing" },
  { title: "Verbal Agreements", description: "Undocumented arrangements with County Boards, landlords, or staff won't transfer" },
  { title: "Hidden Liabilities", description: "Undisclosed lawsuits, wage claims, or tax issues can derail deals" },
  { title: "Key Person Dependency", description: "If the business can't operate without you, buyers see increased risk" },
  { title: "Deferred Maintenance", description: "Neglected facility repairs or vehicle maintenance reduce value" },
];

// Demo data for pre-populated checklist
const DEMO_SUCCESSION_ITEMS = [
  "assess-1", "assess-3", "assess-4",
  "prepare-2", "prepare-3",
  "sell-1", "sell-2", "sell-3"
];

export default function SuccessionPlanningPage() {
  const { hasFeatureAccess, tier } = useSubscription();
  const { isDemoMode: isDemo } = useDemo();
  const { user } = useAuth();
  const { loadProgress, saveProgress, isAuthenticated } = useLifecycleProgress("succession-checklist");

  const [activeTab, setActiveTab] = useState("assessment");
  const [completedItems, setCompletedItems] = useState<Set<string>>(new Set());
  const [isLoadingChecklist, setIsLoadingChecklist] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentAudio, setCurrentAudio] = useState<string | null>(null);
  const [expandedPhase, setExpandedPhase] = useState<string | null>("assess");

  const hasFullAccess = hasFeatureAccess("agency_succession_full");
  const hasBasicAccess = hasFeatureAccess("agency_succession_basic");

  // Load checklist from database or localStorage on mount
  useEffect(() => {
    if (isDemo) {
      setCompletedItems(new Set(DEMO_SUCCESSION_ITEMS));
      setIsLoadingChecklist(false);
    } else {
      loadProgress().then((items) => {
        if (Array.isArray(items)) {
          setCompletedItems(new Set(items));
        }
        setIsLoadingChecklist(false);
      });
    }
  }, [isDemo, loadProgress]);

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

  const speakPhaseGuidance = async (phase: TimelinePhase) => {
    if (!window.speechSynthesis) {
      toast.error("Text-to-speech not supported");
      return;
    }

    if (isSpeaking && currentAudio === phase.id) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setCurrentAudio(null);
      return;
    }

    window.speechSynthesis.cancel();
    await waitForVoices();

    const text = addNaturalPauses(phase.audioScript);
    const utterance = createNaturalUtterance(text);

    utterance.onstart = () => {
      setIsSpeaking(true);
      setCurrentAudio(phase.id);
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

  const speakSectionGuidance = async (sectionKey: keyof typeof SECTION_AUDIO_SCRIPTS) => {
    if (!window.speechSynthesis) {
      toast.error("Text-to-speech not supported");
      return;
    }

    if (isSpeaking && currentAudio === sectionKey) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setCurrentAudio(null);
      return;
    }

    window.speechSynthesis.cancel();
    await waitForVoices();

    const text = addNaturalPauses(SECTION_AUDIO_SCRIPTS[sectionKey]);
    const utterance = createNaturalUtterance(text);

    utterance.onstart = () => {
      setIsSpeaking(true);
      setCurrentAudio(sectionKey);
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

  const getPhaseProgress = (phase: TimelinePhase) => {
    const completed = phase.tasks.filter(task => completedItems.has(task.id)).length;
    return Math.round((completed / phase.tasks.length) * 100);
  };

  const currentPhases = activeTab === "succession" ? SUCCESSION_PHASES : CLOSING_PHASES;

  return (
    <>
      <Helmet>
        <title>Succession Planning | FocusOS</title>
        <meta name="description" content="Plan your agency exit strategy - succession, sale, or closure guidance for Ohio DD providers" />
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
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <Heart className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">
                      Succession Planning
                    </h1>
                    {isDemo && <DemoDataBadge />}
                  </div>
                  <p className="text-muted-foreground">
                    Transition, sell, or close your agency with confidence
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Main Content */}
        <div className="container max-w-6xl mx-auto px-4 py-8">
          <DemoModeActivationTip 
            description="sample succession assessments, practice scenarios, and transition planning tools"
            className="mb-6"
          />
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="flex flex-wrap h-auto gap-1 w-full max-w-3xl sm:grid sm:grid-cols-6">
              <Tooltip>
                <TooltipTrigger asChild>
                  <TabsTrigger value="assessment" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[50px] gap-1">
                    <ClipboardCheck className="w-3 h-3 sm:w-4 sm:h-4 text-blue-500" />
                    <span className="hidden sm:inline">Assessment</span>
                  </TabsTrigger>
                </TooltipTrigger>
                <TooltipContent>Readiness Assessment</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <TabsTrigger value="scenarios" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[50px] gap-1">
                    <GraduationCap className="w-3 h-3 sm:w-4 sm:h-4 text-purple-500" />
                    <span className="hidden sm:inline">Scenarios</span>
                  </TabsTrigger>
                </TooltipTrigger>
                <TooltipContent>Practice Scenarios</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <TabsTrigger value="succession" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[50px] gap-1">
                    <UserCheck className="w-3 h-3 sm:w-4 sm:h-4 text-green-500" />
                    <span className="hidden sm:inline">Succession</span>
                  </TabsTrigger>
                </TooltipTrigger>
                <TooltipContent>Succession Timeline</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <TabsTrigger value="selling" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[50px] gap-1">
                    <DollarSign className="w-3 h-3 sm:w-4 sm:h-4 text-emerald-500" />
                    <span className="hidden sm:inline">Selling</span>
                  </TabsTrigger>
                </TooltipTrigger>
                <TooltipContent>Selling Your Agency</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <TabsTrigger value="closing" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[50px] gap-1">
                    <Building2 className="w-3 h-3 sm:w-4 sm:h-4 text-orange-500" />
                    <span className="hidden sm:inline">Closing</span>
                  </TabsTrigger>
                </TooltipTrigger>
                <TooltipContent>Agency Closure</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <TabsTrigger value="forms" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[50px] gap-1">
                    <FileText className="w-3 h-3 sm:w-4 sm:h-4 text-cyan-500" />
                    <span className="hidden sm:inline">Forms</span>
                  </TabsTrigger>
                </TooltipTrigger>
                <TooltipContent>Forms & Templates</TooltipContent>
              </Tooltip>
            </TabsList>
            
            {/* Assessment Tab */}
            <TabsContent value="assessment" className="space-y-6">
              <Card className="bg-muted/30">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm flex-1">
                      Take the <strong>Succession Readiness Assessment</strong> to evaluate where your agency stands and identify areas needing attention before transition.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => speakSectionGuidance("assessment")}
                      className="gap-1.5 shrink-0"
                    >
                      {isSpeaking && currentAudio === "assessment" ? (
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
                  </div>
                </CardContent>
              </Card>
              <SuccessionAssessment />
            </TabsContent>

            {/* Scenarios Tab */}
            <TabsContent value="scenarios" className="space-y-6">
              <Card className="bg-muted/30">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <p className="text-sm">
                      Practice <strong>real-world succession scenarios</strong> to test your decision-making skills. Earn points for correct answers and celebrate when you master each category!
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => speakSectionGuidance("scenarios")}
                      className="gap-2 shrink-0"
                    >
                      {isSpeaking && currentAudio === "scenarios" ? (
                        <>
                          <VolumeX className="w-4 h-4" />
                          Stop
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-4 h-4" />
                          Instructions
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
              <SuccessionScenarios isDemo={isDemo} />
            </TabsContent>

            {/* Succession/Closing Timeline */}
            <TabsContent value="succession" className="space-y-6">
              <Card className="bg-muted/30">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <p className="text-sm">
                      <strong>Internal succession</strong> involves transitioning leadership to existing staff or family members. 
                      This path requires developing successors and gradually transferring responsibilities over 1-2 years.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => speakSectionGuidance("succession")}
                      className="gap-2 shrink-0"
                    >
                      {isSpeaking && currentAudio === "succession" ? (
                        <>
                          <VolumeX className="w-4 h-4" />
                          Stop
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-4 h-4" />
                          Instructions
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Exit Models */}
              <ExitModelsSection />

              {SUCCESSION_PHASES.map((phase, index) => (
                <motion.div
                  key={phase.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className={cn(
                    "transition-all",
                    expandedPhase === phase.id && "ring-2 ring-primary/50"
                  )}>
                    <CardHeader 
                      className="cursor-pointer"
                      onClick={() => setExpandedPhase(expandedPhase === phase.id ? null : phase.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "w-10 h-10 rounded-full flex items-center justify-center",
                            getPhaseProgress(phase) === 100 
                              ? "bg-emerald-500/20 text-emerald-500"
                              : "bg-primary/20 text-primary"
                          )}>
                            {getPhaseProgress(phase) === 100 ? (
                              <CheckCircle2 className="w-5 h-5" />
                            ) : (
                              phase.icon
                            )}
                          </div>
                          <div>
                            <CardTitle className="text-lg">{phase.title}</CardTitle>
                            <CardDescription>{phase.timeframe}</CardDescription>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant={getPhaseProgress(phase) === 100 ? "default" : "secondary"}>
                            {getPhaseProgress(phase)}%
                          </Badge>
                          <ChevronRight className={cn(
                            "w-5 h-5 transition-transform",
                            expandedPhase === phase.id && "rotate-90"
                          )} />
                        </div>
                      </div>
                      <Progress value={getPhaseProgress(phase)} className="h-1 mt-3" />
                    </CardHeader>

                    <AnimatePresence>
                      {expandedPhase === phase.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <CardContent className="pt-0 space-y-4">
                            <p className="text-sm text-muted-foreground">{phase.description}</p>

                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    speakPhaseGuidance(phase);
                                  }}
                                  className="gap-2"
                                >
                                  {isSpeaking && currentAudio === phase.id ? (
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
                              <TooltipContent>Audio guidance for this phase</TooltipContent>
                            </Tooltip>

                            <div className="space-y-2">
                              {phase.tasks.map((task) => (
                                <div
                                  key={task.id}
                                  className={cn(
                                    "flex items-start gap-3 p-3 rounded-lg border transition-colors",
                                    completedItems.has(task.id)
                                      ? "bg-emerald-500/10 border-emerald-500/30"
                                      : "bg-card border-border"
                                  )}
                                >
                                  <Checkbox
                                    id={task.id}
                                    checked={completedItems.has(task.id)}
                                    onCheckedChange={() => toggleItem(task.id)}
                                    className="mt-0.5"
                                  />
                                  <div className="flex-1">
                                    <label
                                      htmlFor={task.id}
                                      className={cn(
                                        "font-medium cursor-pointer flex items-center gap-2",
                                        completedItems.has(task.id) && "line-through text-muted-foreground"
                                      )}
                                    >
                                      {task.label}
                                      {task.critical && (
                                        <Badge variant="destructive" className="text-xs">Critical</Badge>
                                      )}
                                    </label>
                                    {task.description && (
                                      <p className="text-sm text-muted-foreground">{task.description}</p>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>

                            {/* Examples & Pitfalls for Succession phases */}
                            {PHASE_GUIDANCE[phase.id] && (
                              <div className="space-y-4 mt-4 pt-4 border-t">
                                <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                                  <h5 className="font-medium text-primary flex items-center gap-2 mb-3">
                                    <CheckCircle className="w-4 h-4" />
                                    Success Examples
                                  </h5>
                                  <ul className="space-y-2">
                                    {PHASE_GUIDANCE[phase.id].examples.map((ex, idx) => (
                                      <li key={idx} className="text-sm flex items-start gap-2">
                                        <span className="text-primary mt-1">✓</span>
                                        {ex}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                                <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/30">
                                  <h5 className="font-medium text-amber-600 flex items-center gap-2 mb-3">
                                    <AlertTriangle className="w-4 h-4" />
                                    Pitfalls to Avoid
                                  </h5>
                                  <div className="grid gap-2 sm:grid-cols-2">
                                    {PHASE_GUIDANCE[phase.id].pitfalls.map((pitfall, idx) => (
                                      <div key={idx} className="text-sm">
                                        <p className="font-medium">{pitfall.title}</p>
                                        <p className="text-xs text-foreground">{pitfall.description}</p>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setActiveTab("forms")}
                                  className="gap-2"
                                >
                                  <FileText className="w-4 h-4" />
                                  View Forms & Templates
                                </Button>
                              </div>
                            )}
                          </CardContent>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </Card>
                </motion.div>
              ))}
            </TabsContent>

            {/* Selling Tab */}
            <TabsContent value="selling" className="space-y-6">
              <Card className="bg-muted/30">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <p className="text-sm">
                      <strong>Selling your agency</strong> to an outside buyer can maximize your return while ensuring continuity for individuals served. 
                      DD provider agencies typically sell for 2-4x annual EBITDA depending on various factors.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => speakSectionGuidance("selling")}
                      className="gap-2 shrink-0"
                    >
                      {isSpeaking && currentAudio === "selling" ? (
                        <>
                          <VolumeX className="w-4 h-4" />
                          Stop
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-4 h-4" />
                          Instructions
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Valuation Factors Dropdown */}
              <ValuationFactorsDropdown />

              {/* Valuation Calculator */}
              <ValuationCalculator />

              {/* Due Diligence Checklist */}
              <DueDiligenceSection
                completedItems={completedItems}
                toggleItem={toggleItem}
              />

              {/* Buyer Marketplace */}
              <BuyerMarketplace />

              {/* Warning */}
              <Card className="border-yellow-500/30 bg-yellow-500/5">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-yellow-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-yellow-600">Confidentiality is Critical</p>
                      <p className="text-sm text-muted-foreground">
                        Keep sale discussions confidential until a deal is finalized. Premature disclosure can cause 
                        staff turnover and uncertainty that hurts your agency's value.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Closing Tab */}
            <TabsContent value="closing" className="space-y-6">
              <Card className="bg-muted/30">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <p className="text-sm">
                      If you decide to <strong>close your agency</strong>, your primary responsibility is ensuring continuity of care for all individuals served.
                      Begin planning at least 90 days before your target date.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => speakSectionGuidance("closing")}
                      className="gap-2 shrink-0"
                    >
                      {isSpeaking && currentAudio === "closing" ? (
                        <>
                          <VolumeX className="w-4 h-4" />
                          Stop
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-4 h-4" />
                          Instructions
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-destructive/30 bg-destructive/5">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <Shield className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-destructive">Critical Obligation</p>
                      <p className="text-sm text-muted-foreground">
                        Your primary responsibility when closing is ensuring continuity of care for all individuals served. 
                        Work closely with SSAs to ensure smooth transitions to new providers.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {CLOSING_PHASES.map((phase, index) => (
                <motion.div
                  key={phase.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className={cn(
                    "transition-all",
                    expandedPhase === phase.id && "ring-2 ring-primary/50"
                  )}>
                    <CardHeader
                      className="cursor-pointer"
                      onClick={() => setExpandedPhase(expandedPhase === phase.id ? null : phase.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "w-10 h-10 rounded-full flex items-center justify-center",
                            getPhaseProgress(phase) === 100
                              ? "bg-emerald-500/20 text-emerald-500"
                              : "bg-red-500/20 text-red-500"
                          )}>
                            {getPhaseProgress(phase) === 100 ? (
                              <CheckCircle2 className="w-5 h-5" />
                            ) : (
                              phase.icon
                            )}
                          </div>
                          <div>
                            <CardTitle className="text-lg">{phase.title}</CardTitle>
                            <CardDescription>{phase.timeframe}</CardDescription>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant={getPhaseProgress(phase) === 100 ? "default" : "secondary"}>
                            {getPhaseProgress(phase)}%
                          </Badge>
                          <ChevronRight className={cn(
                            "w-5 h-5 transition-transform",
                            expandedPhase === phase.id && "rotate-90"
                          )} />
                        </div>
                      </div>
                      <Progress value={getPhaseProgress(phase)} className="h-1 mt-3" />
                    </CardHeader>

                    <AnimatePresence>
                      {expandedPhase === phase.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <CardContent className="pt-0 space-y-4">
                            <p className="text-sm text-muted-foreground">{phase.description}</p>

                            <Button
                              variant="outline"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                speakPhaseGuidance(phase);
                              }}
                              className="gap-2"
                            >
                              {isSpeaking && currentAudio === phase.id ? (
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

                            <div className="space-y-2">
                              {phase.tasks.map((task) => (
                                <div
                                  key={task.id}
                                  className={cn(
                                    "flex items-start gap-3 p-3 rounded-lg border transition-colors",
                                    completedItems.has(task.id)
                                      ? "bg-emerald-500/10 border-emerald-500/30"
                                      : "bg-card border-border"
                                  )}
                                >
                                  <Checkbox
                                    id={task.id}
                                    checked={completedItems.has(task.id)}
                                    onCheckedChange={() => toggleItem(task.id)}
                                    className="mt-0.5"
                                  />
                                  <div className="flex-1">
                                    <label
                                      htmlFor={task.id}
                                      className={cn(
                                        "font-medium cursor-pointer flex items-center gap-2",
                                        completedItems.has(task.id) && "line-through text-muted-foreground"
                                      )}
                                    >
                                      {task.label}
                                      {task.critical && (
                                        <Badge variant="destructive" className="text-xs">Critical</Badge>
                                      )}
                                    </label>
                                    {task.description && (
                                      <p className="text-sm text-muted-foreground">{task.description}</p>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>

                            {/* Examples & Pitfalls for Closing phases */}
                            {PHASE_GUIDANCE[phase.id] && (
                              <div className="space-y-4 mt-4 pt-4 border-t">
                                <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                                  <h5 className="font-medium text-primary flex items-center gap-2 mb-3">
                                    <CheckCircle className="w-4 h-4" />
                                    Success Examples
                                  </h5>
                                  <ul className="space-y-2">
                                    {PHASE_GUIDANCE[phase.id].examples.map((ex, idx) => (
                                      <li key={idx} className="text-sm flex items-start gap-2">
                                        <span className="text-primary mt-1">✓</span>
                                        {ex}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                                <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/30">
                                  <h5 className="font-medium text-amber-600 flex items-center gap-2 mb-3">
                                    <AlertTriangle className="w-4 h-4" />
                                    Pitfalls to Avoid
                                  </h5>
                                  <div className="grid gap-2 sm:grid-cols-2">
                                    {PHASE_GUIDANCE[phase.id].pitfalls.map((pitfall, idx) => (
                                      <div key={idx} className="text-sm">
                                        <p className="font-medium">{pitfall.title}</p>
                                        <p className="text-xs text-foreground">{pitfall.description}</p>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setActiveTab("forms")}
                                  className="gap-2"
                                >
                                  <FileText className="w-4 h-4" />
                                  View Forms & Templates
                                </Button>
                              </div>
                            )}
                          </CardContent>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </Card>
                </motion.div>
              ))}
            </TabsContent>

            {/* Forms & Templates Tab */}
            <TabsContent value="forms" className="space-y-6">
              <Card className="bg-muted/30">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <p className="text-sm">
                      Access <strong>ready-to-use forms, checklists, and templates</strong> for succession planning. Toggle Demo Mode to see examples with sample data.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => speakSectionGuidance("forms")}
                      className="gap-2 shrink-0"
                    >
                      {isSpeaking && currentAudio === "forms" ? (
                        <>
                          <VolumeX className="w-4 h-4" />
                          Stop
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-4 h-4" />
                          Instructions
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
              <SuccessionForms />
              
              {/* Legal Document Templates */}
              <LegalDocumentTemplates />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
}
