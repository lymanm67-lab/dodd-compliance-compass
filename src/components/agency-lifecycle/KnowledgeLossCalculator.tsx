import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { 
  Brain, AlertTriangle, BookOpen, ClipboardCheck, 
  DollarSign, TrendingUp, Volume2, VolumeX, Users,
  FileWarning, Clock, ShieldAlert
} from "lucide-react";
import { speakText, stopSpeaking, isSpeaking } from "@/lib/speechUtils";

// ─── Scenarios ───────────────────────────────────────────────
const KNOWLEDGE_LOSS_SCENARIOS = [
  {
    icon: Users,
    title: "The Lead DSP Who Quit Without Notice",
    setting: "A 15-person residential agency in rural Ohio",
    story: "Maria was the lead DSP for 4 years. She managed med passes, knew every individual's behavioral triggers, and kept binder documentation current. When she left with two days' notice, no one knew where she stored updated ISP notes, which individuals had PRN medication protocols, or how she scheduled weekend coverage. Within 3 weeks, the agency received 2 MUI reports and a medication error citation.",
    impact: "Estimated cost: $12,000 in rework, corrective action plans, and overtime to cover her shifts while retraining.",
    lesson: "Maria's knowledge was never documented. FocusOS helps agencies capture and centralize this critical operational knowledge before it walks out the door.",
  },
  {
    icon: FileWarning,
    title: "The Billing Specialist Who Retired",
    setting: "A mid-sized adult day services provider",
    story: "James handled all Medicaid billing for 6 years. He knew every denial code, which MCOs required prior auth, and the exact formatting each payer portal expected. When he retired, the new hire submitted claims with incorrect taxonomy codes and missed 3 authorization renewal deadlines. Revenue dropped 30% for two months.",
    impact: "Estimated cost: $22,000 in denied claims, resubmission labor, and lost revenue during the knowledge gap.",
    lesson: "James's billing knowledge existed only in his head. Structured documentation and checklists could have prevented every one of these errors.",
  },
  {
    icon: Clock,
    title: "The Program Manager Turnover Spiral",
    setting: "A 30-staff I-D-D agency with 3 group homes",
    story: "Over 18 months, the agency lost 3 program managers in succession. Each new manager spent their first 60 days re-learning the compliance calendar, rebuilding staff schedules, and figuring out which certifications were expiring. During each transition, incident reports were filed late, training records fell behind, and two homes failed their annual survey.",
    impact: "Estimated cost: $35,000 across all three transitions in onboarding time, survey penalties, and corrective actions.",
    lesson: "When operational knowledge isn't systematized, every leadership change restarts the clock. The agency pays the same learning curve cost over and over.",
  },
  {
    icon: ShieldAlert,
    title: "The Compliance Officer Who Was the Only One Who Knew",
    setting: "A home health and HCBS waiver provider",
    story: "Denise was the sole person who tracked OAC rule changes, managed the provider certification renewal timeline, and maintained the background check schedule. When she took medical leave unexpectedly, the agency missed a Rapback enrollment deadline and a provider certification renewal. They operated out of compliance for 6 weeks before catching it.",
    impact: "Estimated cost: $18,000 in emergency consulting fees, expedited re-certification, and potential referral holds.",
    lesson: "Single points of failure in compliance knowledge are the most dangerous kind of knowledge loss. If only one person knows the deadlines, you're one resignation away from a crisis.",
  },
];

// ─── Real-world examples ────────────────────────────────────
const KNOWLEDGE_LOSS_EXAMPLES = [
  {
    category: "Rework",
    examples: [
      "New staff re-creating ISP summary templates that already existed on a former employee's computer",
      "Rewriting incident report procedures because the previous version wasn't saved to a shared drive",
      "Rebuilding a staff training schedule from scratch after the coordinator left",
    ],
  },
  {
    category: "Errors & Gaps",
    examples: [
      "Medication administration errors because PRN protocols weren't formally documented",
      "Missed fire drill schedules because only one person tracked them in a personal calendar",
      "Incorrect service codes submitted because the billing reference guide was in someone's desk drawer",
    ],
  },
  {
    category: "Slower Onboarding",
    examples: [
      "New hires spending 2 weeks asking coworkers how to use the EVV system instead of following a documented process",
      "Supervisors spending 10+ hours per new hire explaining unwritten policies",
      "New DSPs learning individual preferences through trial and error instead of reading documented care preferences",
    ],
  },
  {
    category: "Audit Penalties",
    examples: [
      "Missing Rights Restriction Committee documentation because the former chair kept records locally",
      "Incomplete training transcripts discovered during a DODD survey",
      "Expired staff certifications found during an MCO audit because the tracking spreadsheet left with the admin",
    ],
  },
];

// ─── TTS Scripts ─────────────────────────────────────────────
const TTS_SCRIPTS = {
  overview: `Knowledge loss is one of the most expensive and overlooked costs in H-C-B-S agencies. When staff leave, they don't just take their time, they take everything they knew about your operations. Unfinished tasks, unshared practices, unsaved documentation, untracked compliance steps, and tribal operational knowledge. This calculator helps you put a real dollar figure on what that costs your agency every year. For a typical 20-staff provider with average turnover, we commonly see knowledge loss costs between forty thousand and one hundred twenty thousand dollars annually. That's on top of the direct cost of replacing the employee.`,
  
  scenarios: `Let's walk through some real-world scenarios that Ohio providers deal with every day. In one case, a lead D-S-P who had been with an agency for four years quit with just two days' notice. She was the only person who knew where updated I-S-P notes were stored, which individuals had P-R-N medication protocols, and how weekend coverage was scheduled. Within three weeks, the agency had two M-U-I reports and a medication error citation. The estimated cost was twelve thousand dollars. In another case, a billing specialist who retired took six years of Medicaid billing knowledge with him. The new hire submitted claims with incorrect taxonomy codes, missed authorization renewals, and revenue dropped thirty percent for two months. That knowledge gap cost twenty-two thousand dollars. These aren't hypothetical. They happen every month across Ohio.`,
  
  examples: `Here are some common examples of knowledge loss that providers experience. In the rework category, we see new staff re-creating templates that already existed on a former employee's computer, or rewriting procedures because they weren't saved to a shared drive. For errors and gaps, think about medication administration errors because P-R-N protocols weren't formally documented, or missed fire drill schedules because only one person tracked them. Slower onboarding shows up when new hires spend two weeks asking coworkers how to use the E-V-V system instead of following a documented process. And for audit penalties, we see things like missing Rights Restriction Committee documentation or expired staff certifications found during an M-C-O audit. Every one of these costs your agency real money and real compliance risk.`,
  
  calculator: `Use this calculator to estimate your agency's annual knowledge loss cost. Enter your total staff count, your annual turnover rate, and the median hourly wage for your team. The calculator breaks the cost into three areas. First, rework and inefficiency, which accounts for the hours your team spends redoing work that departed employees already knew how to do. Second, slow onboarding, which measures the lost productive hours while new hires get up to speed without documented processes. And third, audit gaps and penalties, which estimates the cost of citations and corrective actions caused by documentation gaps. Adjust the inputs to match your agency's situation and see how quickly knowledge loss adds up.`,
};

// ─── Data constants ──────────────────────────────────────────
const KNOWLEDGE_LOSS_SOURCES = [
  {
    icon: BookOpen,
    title: "Rework & Inefficiency",
    description: "When experienced staff leave and no one replaces their knowledge, new staff repeat work, errors go undetected longer, and documentation trails are incomplete.",
    details: "2–6 hours of rework per week at $18–$25/hr",
    rangePerPosition: { low: 1800, high: 7800 },
  },
  {
    icon: TrendingUp,
    title: "Slow Onboarding",
    description: "New hires take longer to reach proficiency because systems aren't documented, training folders are inconsistent, and tacit knowledge was never written down.",
    details: "40–80 lost productive hours per new hire",
    rangePerPosition: { low: 720, high: 2000 },
  },
  {
    icon: ClipboardCheck,
    title: "Audit Gaps & Penalties",
    description: "Documentation gaps from knowledge loss lead to citations, repeat findings, financial penalties, and corrective action costs.",
    details: "Single deficiency: $500–$2,000 in admin work; $5,000–$15,000 in total impact",
    rangePerPosition: { low: 500, high: 2000 },
  },
];

const TRIBAL_KNOWLEDGE_ITEMS = [
  "Unfinished tasks",
  "Unshared practices",
  "Unsaved documentation",
  "Untracked compliance steps",
  "Tribal operational knowledge",
];

// ─── TTS Button component ───────────────────────────────────
function TTSButton({ scriptKey, label }: { scriptKey: keyof typeof TTS_SCRIPTS; label: string }) {
  const [playing, setPlaying] = useState(false);

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (playing) {
      stopSpeaking();
      setPlaying(false);
    } else {
      stopSpeaking();
      setPlaying(true);
      const utterance = new SpeechSynthesisUtterance(TTS_SCRIPTS[scriptKey]);
      utterance.rate = 0.92;
      utterance.pitch = 1.02;
      utterance.onend = () => setPlaying(false);
      utterance.onerror = () => setPlaying(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleToggle}
      className="gap-1.5 text-xs h-7 px-2"
    >
      {playing ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
      {playing ? "Stop" : label}
    </Button>
  );
}

// ─── Main component ─────────────────────────────────────────
export function KnowledgeLossCalculator() {
  const [staffCount, setStaffCount] = useState(20);
  const [turnoverRate, setTurnoverRate] = useState(40);
  const [medianWage, setMedianWage] = useState(20);
  const [reworkHoursPerWeek, setReworkHoursPerWeek] = useState(4);
  const [onboardingHoursLost, setOnboardingHoursLost] = useState(60);
  const [auditPenaltyCost, setAuditPenaltyCost] = useState(8000);

  const newHiresPerYear = Math.round((turnoverRate / 100) * staffCount);
  const rolesWithInefficiency = Math.round(newHiresPerYear * 0.6);

  const reworkCostPerRole = reworkHoursPerWeek * 52 * medianWage;
  const totalReworkCost = rolesWithInefficiency * reworkCostPerRole;

  const onboardingCostPerHire = onboardingHoursLost * medianWage;
  const totalOnboardingCost = newHiresPerYear * onboardingCostPerHire;

  const totalKnowledgeLoss = totalReworkCost + totalOnboardingCost + auditPenaltyCost;

  return (
    <div className="space-y-4">
      {/* What is Knowledge Loss + TTS */}
      <div className="border rounded-lg p-4 bg-gradient-to-r from-purple-500/10 to-pink-500/10">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-purple-600" />
            <span className="font-semibold">What is Knowledge Loss?</span>
          </div>
          <TTSButton scriptKey="overview" label="Listen" />
        </div>
        <p className="text-sm text-muted-foreground mb-3">
          Knowledge loss happens when staff leave with critical information that was never captured or shared:
        </p>
        <div className="flex flex-wrap gap-2">
          {TRIBAL_KNOWLEDGE_ITEMS.map((item) => (
            <Badge key={item} variant="outline" className="text-xs">
              {item}
            </Badge>
          ))}
        </div>
      </div>

      {/* Calculator Inputs */}
      <div className="border rounded-lg p-3 bg-card">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium">Your Agency Numbers</span>
          <TTSButton scriptKey="calculator" label="How to Use" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-medium">Total Staff</label>
            <Input type="number" value={staffCount} onChange={(e) => setStaffCount(parseInt(e.target.value) || 0)} className="h-9" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">Turnover Rate (%)</label>
            <Input type="number" value={turnoverRate} onChange={(e) => setTurnoverRate(parseInt(e.target.value) || 0)} className="h-9" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">Median Wage ($/hr)</label>
            <Input type="number" value={medianWage} onChange={(e) => setMedianWage(parseFloat(e.target.value) || 0)} className="h-9" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">Rework Hrs/Week</label>
            <Input type="number" value={reworkHoursPerWeek} onChange={(e) => setReworkHoursPerWeek(parseFloat(e.target.value) || 0)} className="h-9" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">Onboarding Hrs Lost</label>
            <Input type="number" value={onboardingHoursLost} onChange={(e) => setOnboardingHoursLost(parseFloat(e.target.value) || 0)} className="h-9" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">Audit/Penalty Cost ($)</label>
            <Input type="number" value={auditPenaltyCost} onChange={(e) => setAuditPenaltyCost(parseFloat(e.target.value) || 0)} className="h-9" />
          </div>
        </div>
      </div>

      {/* Cost Breakdown */}
      <div className="space-y-2">
        {KNOWLEDGE_LOSS_SOURCES.map((source, idx) => (
          <div key={idx} className="border rounded-lg p-3 bg-card">
            <div className="flex items-start gap-2">
              <source.icon className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">{source.title}</span>
                  <span className="text-sm font-bold text-red-600 shrink-0">
                    ${(idx === 0 ? totalReworkCost : idx === 1 ? totalOnboardingCost : auditPenaltyCost).toLocaleString()}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">{source.description}</p>
                <p className="text-xs text-muted-foreground/70 mt-0.5 italic">{source.details}</p>
                {idx === 0 && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {rolesWithInefficiency} roles × ${reworkCostPerRole.toLocaleString()}/role
                  </p>
                )}
                {idx === 1 && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {newHiresPerYear} new hires × ${onboardingCostPerHire.toLocaleString()}/hire
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Total */}
      <div className="border-2 border-red-500/30 rounded-lg p-4 bg-gradient-to-r from-red-500/10 to-orange-500/10">
        <div className="flex items-center gap-2 mb-2">
          <DollarSign className="h-5 w-5 text-red-600" />
          <span className="font-semibold">Total Estimated Knowledge Loss Cost</span>
        </div>
        <p className="text-3xl font-bold text-red-600">
          ${totalKnowledgeLoss.toLocaleString(undefined, { maximumFractionDigits: 0 })}/year
        </p>
        <p className="text-sm text-muted-foreground mt-2">
          For {staffCount} staff at {turnoverRate}% turnover ({newHiresPerYear} new hires/year)
        </p>
      </div>

      {/* Real-World Scenarios */}
      <div className="border rounded-lg p-4 bg-card">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            <span className="font-semibold">Real-World Scenarios</span>
          </div>
          <TTSButton scriptKey="scenarios" label="Listen" />
        </div>
        <Accordion type="single" collapsible className="w-full">
          {KNOWLEDGE_LOSS_SCENARIOS.map((scenario, idx) => (
            <AccordionItem key={idx} value={`scenario-${idx}`}>
              <AccordionTrigger className="text-left text-sm py-3">
                <div className="flex items-center gap-2">
                  <scenario.icon className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span>{scenario.title}</span>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-2 pl-6">
                  <p className="text-xs font-medium text-muted-foreground italic">
                    {scenario.setting}
                  </p>
                  <p className="text-sm">{scenario.story}</p>
                  <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded p-2">
                    <p className="text-xs font-semibold text-red-700 dark:text-red-400">{scenario.impact}</p>
                  </div>
                  <div className="bg-primary/5 border border-primary/20 rounded p-2">
                    <p className="text-xs text-primary font-medium">💡 {scenario.lesson}</p>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>

      {/* Common Examples */}
      <div className="border rounded-lg p-4 bg-card">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-blue-600" />
            <span className="font-semibold">Common Examples by Category</span>
          </div>
          <TTSButton scriptKey="examples" label="Listen" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {KNOWLEDGE_LOSS_EXAMPLES.map((cat, idx) => (
            <div key={idx} className="border rounded-lg p-3 bg-muted/30">
              <p className="text-xs font-semibold mb-2">{cat.category}</p>
              <ul className="space-y-1.5">
                {cat.examples.map((ex, exIdx) => (
                  <li key={exIdx} className="text-xs text-muted-foreground flex gap-1.5">
                    <span className="text-muted-foreground/50 shrink-0">•</span>
                    <span>{ex}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Why This Matters callout */}
      <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
        <div className="flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5" />
          <div className="text-xs">
            <p className="font-medium text-amber-800 dark:text-amber-400 mb-1">Why This Matters</p>
            <p className="text-amber-700 dark:text-amber-300">
              When staff leave, your agency doesn't just pay to replace them. You pay in lost knowledge, 
              duplicated work, slower onboarding, gaps in documentation, and sometimes even citations. 
              For many small to mid-sized DODD providers, this cost commonly ranges from <strong>$40,000 to over $120,000</strong> each year.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
