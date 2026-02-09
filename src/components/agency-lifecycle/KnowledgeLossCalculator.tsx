import { useState, useCallback, useEffect } from "react";
import { SalaryScanner } from "@/components/agency-lifecycle/SalaryScanner";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { 
  Brain, AlertTriangle, BookOpen, ClipboardCheck, 
  DollarSign, TrendingUp, Volume2, VolumeX, Users,
  FileWarning, Clock, ShieldAlert, FlaskConical, Lightbulb, HelpCircle,
  ChevronDown, ChevronUp
} from "lucide-react";
import { stopSpeaking } from "@/lib/speechUtils";
import { PROVIDER_TYPE_CONFIG, type ServiceProviderTypeId } from "@/constants/providerTypes";
import { getProviderKnowledgeLossData, type ProviderKnowledgeLossData } from "@/data/knowledgeLossProviderData";
import { useDemo } from "@/contexts/DemoContext";
import { DEMO_KNOWLEDGE_LOSS_CONFIG } from "@/data/demoKnowledgeLossData";
import { toast } from "sonner";

// ─── General TTS Scripts ─────────────────────────────────────
const GENERAL_TTS_SCRIPTS = {
  overview: `Knowledge loss is one of the most expensive and overlooked costs in H-C-B-S agencies. When staff leave, they don't just take their time, they take everything they knew about your operations. Unfinished tasks, unshared practices, unsaved documentation, untracked compliance steps, and tribal operational knowledge. This calculator helps you put a real dollar figure on what that costs your agency every year. Select your provider type to see scenarios specific to your operation.`,
  calculator: `Use this calculator to estimate your agency's annual knowledge loss cost. Enter your total staff count, your annual turnover rate, and the median hourly wage for your team. The calculator breaks the cost into three areas: rework and inefficiency, slow onboarding, and audit gaps and penalties. Adjust the inputs to match your agency's situation and see how quickly knowledge loss adds up.`,
};

const KNOWLEDGE_LOSS_SOURCES = [
  {
    icon: BookOpen,
    title: "Rework & Inefficiency",
    description: "Experienced staff leave and new staff repeat work, errors go undetected, documentation trails are incomplete.",
    details: "2–6 hours of rework per week at $18–$25/hr",
  },
  {
    icon: TrendingUp,
    title: "Slow Onboarding",
    description: "New hires take longer to reach proficiency — systems aren't documented, training folders are inconsistent.",
    details: "40–80 lost productive hours per new hire",
  },
  {
    icon: ClipboardCheck,
    title: "Audit Gaps & Penalties",
    description: "Documentation gaps lead to citations, repeat findings, financial penalties, and corrective action costs.",
    details: "Single deficiency: $500–$2,000 in admin work; $5,000–$15,000 in total impact",
  },
];

const TRIBAL_KNOWLEDGE_ITEMS = [
  "Unfinished tasks",
  "Unshared practices",
  "Unsaved documentation",
  "Untracked compliance steps",
  "Tribal operational knowledge",
];

// ─── Reusable TTS Button ────────────────────────────────────
function TTSButton({ text, label }: { text: string; label: string }) {
  const [playing, setPlaying] = useState(false);

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (playing) {
      stopSpeaking();
      setPlaying(false);
    } else {
      stopSpeaking();
      setPlaying(true);
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.92;
      utterance.pitch = 1.02;
      utterance.onend = () => setPlaying(false);
      utterance.onerror = () => setPlaying(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <Button variant="ghost" size="sm" onClick={handleToggle} className="gap-1.5 text-xs h-7 px-2">
      {playing ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
      {playing ? "Stop" : label}
    </Button>
  );
}

// ─── Provider Type Selector ─────────────────────────────────
const SERVICE_PROVIDER_IDS: ServiceProviderTypeId[] = [
  "icf", "group-home", "shared-living", "independent", "agency-nonmed",
  "home-health", "youth-housing", "money-manager", "medical-transport", "adult-day",
];

function ProviderTypeSelector({ selected, onSelect }: { selected: ServiceProviderTypeId | null; onSelect: (id: ServiceProviderTypeId) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {SERVICE_PROVIDER_IDS.map((id) => {
        const config = PROVIDER_TYPE_CONFIG[id];
        const isSelected = selected === id;
        return (
          <button
            key={id}
            onClick={() => onSelect(id)}
            className={`text-xs px-2.5 py-1.5 rounded-full border transition-all ${
              isSelected
                ? `${config.bgColor} ${config.borderColor} ${config.color} font-semibold shadow-sm`
                : "bg-muted/50 border-transparent text-muted-foreground hover:bg-muted"
            }`}
          >
            {config.shortLabel}
          </button>
        );
      })}
    </div>
  );
}

// ─── Provider-Specific Content ──────────────────────────────
function ProviderSpecificContent({ data }: { data: ProviderKnowledgeLossData }) {
  const config = PROVIDER_TYPE_CONFIG[data.providerType];

  return (
    <div className="space-y-3">
      {/* Key Roles & Knowledge Areas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="border rounded-lg p-3 bg-card">
          <p className="text-xs font-semibold mb-2">Key Roles at Risk</p>
          <div className="flex flex-wrap gap-1.5">
            {data.keyRolesAtRisk.map((role) => (
              <Badge key={role} variant="outline" className={`text-xs ${config.borderColor} ${config.color}`}>
                {role}
              </Badge>
            ))}
          </div>
        </div>
        <div className="border rounded-lg p-3 bg-card">
          <p className="text-xs font-semibold mb-2">Critical Knowledge Areas</p>
          <ul className="space-y-1">
            {data.criticalKnowledgeAreas.map((area) => (
              <li key={area} className="text-xs text-muted-foreground flex gap-1.5">
                <span className="text-muted-foreground/50 shrink-0">•</span>
                <span>{area}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Scenarios */}
      <div className="border rounded-lg p-3 bg-card">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <span className="text-sm font-semibold">{config.shortLabel} Scenarios</span>
          </div>
          <TTSButton text={data.ttsScript} label="Listen" />
        </div>
        <Accordion type="single" collapsible className="w-full">
          {data.scenarios.map((scenario, idx) => (
            <AccordionItem key={idx} value={`prov-scenario-${idx}`}>
              <AccordionTrigger className="text-left text-sm py-2.5">
                <div className="flex items-center gap-2">
                  <scenario.icon className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span>{scenario.title}</span>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-2 pl-6">
                  <p className="text-xs font-medium text-muted-foreground italic">{scenario.setting}</p>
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

      {/* Provider-specific examples */}
      <div className="border rounded-lg p-3 bg-card">
        <div className="flex items-center gap-2 mb-2">
          <BookOpen className="h-4 w-4 text-blue-600" />
          <span className="text-sm font-semibold">{config.shortLabel} Examples</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {data.examples.map((cat, idx) => (
            <div key={idx} className="border rounded p-2.5 bg-muted/30">
              <p className="text-xs font-semibold mb-1.5">{cat.category}</p>
              <ul className="space-y-1">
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
    </div>
  );
}

// ─── Main Component ─────────────────────────────────────────
export function KnowledgeLossCalculator() {
  const { isDemoMode } = useDemo();
  const [selectedProvider, setSelectedProvider] = useState<ServiceProviderTypeId | null>(null);
  const [staffCount, setStaffCount] = useState(20);
  const [turnoverRate, setTurnoverRate] = useState(40);
  const [medianWage, setMedianWage] = useState(20);
  const [reworkHoursPerWeek, setReworkHoursPerWeek] = useState(4);
  const [onboardingHoursLost, setOnboardingHoursLost] = useState(60);
  const [auditPenaltyCost, setAuditPenaltyCost] = useState(8000);
  const [showSalaryScanner, setShowSalaryScanner] = useState(false);
  const [demoApplied, setDemoApplied] = useState(false);
  const [expandedInputs, setExpandedInputs] = useState(true);
  const [expandedBreakdown, setExpandedBreakdown] = useState<Set<number>>(new Set());

  // Auto-populate demo data when demo mode is activated
  useEffect(() => {
    if (isDemoMode && !demoApplied) {
      const d = DEMO_KNOWLEDGE_LOSS_CONFIG;
      setSelectedProvider(d.providerType);
      setStaffCount(d.staffCount);
      setTurnoverRate(d.turnoverRate);
      setMedianWage(d.medianWage);
      setReworkHoursPerWeek(d.reworkHoursPerWeek);
      setOnboardingHoursLost(d.onboardingHoursLost);
      setAuditPenaltyCost(d.auditPenaltyCost);
      setDemoApplied(true);
      toast.info("Demo data loaded — Group Home with 32 staff at 45% turnover", { duration: 4000 });
    }
    if (!isDemoMode && demoApplied) {
      setDemoApplied(false);
    }
  }, [isDemoMode, demoApplied]);

  // Auto-populate defaults when provider type is selected
  const handleProviderSelect = (id: ServiceProviderTypeId) => {
    setSelectedProvider(id);
    const data = getProviderKnowledgeLossData(id);
    setTurnoverRate(data.avgTurnoverRate);
    const avgStaff = Math.round((data.typicalStaffCount.low + data.typicalStaffCount.high) / 2);
    setStaffCount(avgStaff);
  };

  // Callback to update median wage from scanner
  const handleSalaryUpdate = useCallback((wage: number) => {
    setMedianWage(wage);
  }, []);

  const providerData = selectedProvider ? getProviderKnowledgeLossData(selectedProvider) : null;

  const newHiresPerYear = Math.round((turnoverRate / 100) * staffCount);
  const rolesWithInefficiency = Math.round(newHiresPerYear * 0.6);
  const reworkCostPerRole = reworkHoursPerWeek * 52 * medianWage;
  const totalReworkCost = rolesWithInefficiency * reworkCostPerRole;
  const onboardingCostPerHire = onboardingHoursLost * medianWage;
  const totalOnboardingCost = newHiresPerYear * onboardingCostPerHire;
  const totalKnowledgeLoss = totalReworkCost + totalOnboardingCost + auditPenaltyCost;

  const providerLabel = selectedProvider ? PROVIDER_TYPE_CONFIG[selectedProvider]?.shortLabel || selectedProvider : "your agency";

  // Build dynamic TTS with provider context and recommendations
  const biggestCost = totalReworkCost >= totalOnboardingCost && totalReworkCost >= auditPenaltyCost
    ? "rework and inefficiency"
    : totalOnboardingCost >= auditPenaltyCost ? "slow onboarding" : "audit gaps and penalties";

  const mitigationScript = totalKnowledgeLoss > 20000
    ? ` Here are recommendations to reduce knowledge loss: Create standardized onboarding checklists to cut onboarding time by 30 to 40 percent. Implement a buddy system pairing new hires with experienced staff. Document all tribal knowledge into a shared operations manual. Schedule monthly knowledge transfer sessions. Cross-train staff across roles to reduce single points of failure.${auditPenaltyCost > 5000 ? " Invest in a compliance tracking system to prevent audit penalties." : ""}`
    : "";

  const dynamicTtsScript = `You selected ${providerLabel}. Based on your numbers, your agency is losing an estimated $${totalKnowledgeLoss.toLocaleString()} per year to knowledge loss. With ${staffCount} staff at ${turnoverRate}% turnover, you're replacing about ${newHiresPerYear} people per year. Your biggest cost driver is ${biggestCost}, at $${Math.max(totalReworkCost, totalOnboardingCost, auditPenaltyCost).toLocaleString()}.${mitigationScript}`;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="border rounded-lg p-4 bg-gradient-to-r from-purple-500/10 to-pink-500/10">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-purple-600" />
            <span className="font-semibold">What is Knowledge Loss?</span>
          </div>
          <TTSButton text={GENERAL_TTS_SCRIPTS.overview} label="Listen" />
        </div>
        <p className="text-sm text-muted-foreground mb-3">
          Knowledge loss happens when staff leave with critical information that was never captured or shared:
        </p>
        <div className="flex flex-wrap gap-2 mb-4">
          {TRIBAL_KNOWLEDGE_ITEMS.map((item) => (
            <Badge key={item} variant="outline" className="text-xs">{item}</Badge>
          ))}
        </div>

        {/* Provider Type Selector */}
        <div className="border-t pt-3">
          <p className="text-xs font-medium mb-2">Select your provider type for tailored scenarios:</p>
          <ProviderTypeSelector selected={selectedProvider} onSelect={handleProviderSelect} />
        </div>

        {/* How it works */}
        <div className="border-t pt-3 mt-3">
          <div className="bg-muted/40 border rounded-lg p-2.5">
            <div className="flex items-start gap-1.5">
              <HelpCircle className="h-3.5 w-3.5 text-primary mt-0.5 shrink-0" />
              <div className="text-[11px] text-muted-foreground space-y-1">
                <p className="font-medium text-foreground">How it works</p>
                <ol className="list-decimal list-inside space-y-0.5">
                  <li>Select your provider type to load industry defaults</li>
                  <li>Adjust the inputs to match your actual staffing numbers</li>
                  <li>Review the cost breakdown to see where you're losing the most</li>
                  <li>Use the recommendations to build a mitigation plan</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Calculator Inputs - Accordion */}
      <div className="border rounded-lg bg-card">
        <div
          className="flex items-center justify-between py-2.5 px-3 cursor-pointer select-none"
          onClick={() => setExpandedInputs(!expandedInputs)}
        >
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">
              Your Agency Numbers
              {selectedProvider && (
                <span className={`ml-2 text-xs ${PROVIDER_TYPE_CONFIG[selectedProvider].color}`}>
                  ({PROVIDER_TYPE_CONFIG[selectedProvider].shortLabel})
                </span>
              )}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <TTSButton text={dynamicTtsScript} label="Listen" />
            {expandedInputs ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
          </div>
        </div>
        {expandedInputs && (
          <div className="px-3 pb-3">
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
        )}
      </div>

      {/* Cost Breakdown - Accordion items */}
      <div className="space-y-2">
        {KNOWLEDGE_LOSS_SOURCES.map((source, idx) => {
          const isExpanded = expandedBreakdown.has(idx);
          const costValue = idx === 0 ? totalReworkCost : idx === 1 ? totalOnboardingCost : auditPenaltyCost;
          const toggleExpanded = () => {
            setExpandedBreakdown(prev => {
              const next = new Set(prev);
              if (next.has(idx)) next.delete(idx);
              else next.add(idx);
              return next;
            });
          };
          return (
            <div key={idx} className="border rounded-lg bg-card">
              <div
                className="flex items-center justify-between py-2.5 px-3 cursor-pointer select-none"
                onClick={toggleExpanded}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <source.icon className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="text-sm font-medium truncate">{source.title}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-sm font-bold text-red-600">${costValue.toLocaleString()}</span>
                  {isExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                </div>
              </div>
              {isExpanded && (
                <div className="px-3 pb-3 pl-9">
                  <p className="text-xs text-muted-foreground">{source.description}</p>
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
              )}
            </div>
          );
        })}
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

        {/* Mitigation recommendations */}
        {totalKnowledgeLoss > 20000 && (
          <div className="mt-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg p-2.5">
            <div className="flex items-start gap-1.5">
              <Lightbulb className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                  How to reduce this cost
                </p>
                <ul className="text-[10px] text-amber-700 dark:text-amber-400 space-y-0.5 list-disc list-inside">
                  <li>Create <strong>standardized onboarding checklists</strong> to cut ramp-up time by 30–40%</li>
                  <li>Implement a <strong>buddy system</strong> pairing new hires with experienced staff</li>
                  <li>Document all <strong>tribal knowledge</strong> into a shared operations manual</li>
                  <li>Schedule <strong>monthly knowledge transfer sessions</strong> across roles</li>
                  <li><strong>Cross-train staff</strong> to reduce single points of failure</li>
                  {auditPenaltyCost > 5000 && <li>Invest in a <strong>compliance tracking system</strong> to prevent audit penalties</li>}
                  {turnoverRate > 50 && <li>Address <strong>root causes of turnover</strong> — wages, scheduling, or culture</li>}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Provider-Specific Content */}
      {providerData && <ProviderSpecificContent data={providerData} />}

      {/* Salary Scanner Integration */}
      <div className="border rounded-lg p-3 bg-card">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-emerald-600" />
            <span className="text-sm font-medium">Market Salary Data</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="h-7 text-xs gap-1.5"
            onClick={() => setShowSalaryScanner(!showSalaryScanner)}
          >
            {showSalaryScanner ? "Hide Scanner" : "Open Salary Scanner"}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          Scan current salary data to auto-populate the median wage in your calculation
        </p>
      </div>

      {showSalaryScanner && (
        <SalaryScanner
          onMedianWageUpdate={handleSalaryUpdate}
          initialProviderType={selectedProvider}
        />
      )}

      {/* No provider selected prompt */}
      {!providerData && !showSalaryScanner && (
        <div className="border border-dashed rounded-lg p-6 text-center">
          <Brain className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">
            Select a provider type above to see tailored scenarios, examples, and key roles at risk
          </p>
        </div>
      )}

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
