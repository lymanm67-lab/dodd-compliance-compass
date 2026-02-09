import { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Calculator, DollarSign, TrendingUp, TrendingDown, AlertTriangle,
  CheckCircle2, Volume2, VolumeX, BarChart3, RotateCcw, HelpCircle, Lightbulb,
  ChevronDown, ChevronUp
} from "lucide-react";
import { PROVIDER_TYPE_CONFIG, type ServiceProviderTypeId } from "@/constants/providerTypes";
import { ProviderTypeSelector } from "./ProviderTypeSelector";
import { DEMO_SALARY_RESULTS } from "@/data/demoKnowledgeLossData";
import { getPositionTemplates } from "@/data/positionTemplateData";
import { useDemo } from "@/contexts/DemoContext";
import { stopSpeaking } from "@/lib/speechUtils";
import { supabase } from "@/integrations/supabase/client";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";


interface BenchmarkResult {
  role: string;
  currentWage: number;
  marketLow: number;
  marketMedian: number;
  marketHigh: number;
  percentile: number;
  status: "below" | "competitive" | "above" | "empty";
  gap: number;
  hasData: boolean;
}

function TTSButton({ text, label }: { text: string; label: string }) {
  const [playing, setPlaying] = useState(false);
  const handleToggle = () => {
    if (playing) { stopSpeaking(); setPlaying(false); }
    else {
      stopSpeaking(); setPlaying(true);
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.92; u.pitch = 1.02;
      u.onend = () => setPlaying(false);
      u.onerror = () => setPlaying(false);
      window.speechSynthesis.speak(u);
    }
  };
  return (
    <Button variant="ghost" size="sm" onClick={handleToggle} className="gap-1.5 text-xs h-7 px-2">
      {playing ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
      {playing ? "Stop" : label}
    </Button>
  );
}

export function SalaryBenchmarkCalculator() {
  const [expandedRoles, setExpandedRoles] = useState<Set<string>>(new Set());
  const { isDemoMode } = useDemo();
  const [selectedProvider, setSelectedProvider] = useState<ServiceProviderTypeId | null>(isDemoMode ? "group-home" : null);
  const [currentWages, setCurrentWages] = useState<Record<string, number>>({});
  const [headcounts, setHeadcounts] = useState<Record<string, number>>({});
  const [marketData, setMarketData] = useState<any[]>([]);
  const [includedRoles, setIncludedRoles] = useState<Set<string>>(new Set());

  // Load market data from DB or demo
  useEffect(() => {
    if (!selectedProvider) return;
    if (isDemoMode) {
      const demoData = DEMO_SALARY_RESULTS[selectedProvider] || [];
      setMarketData(demoData);
      // Auto-populate demo wages slightly below median
      const demoWages: Record<string, number> = {};
      const demoHeadcounts: Record<string, number> = {};
      const demoIncluded = new Set<string>();
      demoData.forEach((r: any) => {
        demoWages[r.role_title] = Math.round((r.hourly_median * 0.9) * 100) / 100;
        demoHeadcounts[r.role_title] = Math.floor(Math.random() * 6) + 2;
        demoIncluded.add(r.role_title);
      });
      setCurrentWages(demoWages);
      setHeadcounts(demoHeadcounts);
      setIncludedRoles(demoIncluded);
    } else {
      setCurrentWages({});
      setHeadcounts({});
      setIncludedRoles(new Set());
      loadMarketData(selectedProvider);
    }
  }, [selectedProvider, isDemoMode]);

  async function loadMarketData(providerType: ServiceProviderTypeId) {
    const { data } = await supabase
      .from("salary_market_data")
      .select("*")
      .eq("provider_type", providerType)
      .order("role_title");
    if (data && data.length > 0) {
      setMarketData(data);
    } else {
      const templates = getPositionTemplates(providerType);
      setMarketData(templates.map(t => ({
        role_title: t.title,
        hourly_low: t.hourlyRange.low,
        hourly_median: (t.hourlyRange.low + t.hourlyRange.high) / 2,
        hourly_high: t.hourlyRange.high,
      })));
    }
  }

  function handleClearData() {
    setCurrentWages({});
    setHeadcounts({});
    setIncludedRoles(new Set());
  }

  function toggleRole(role: string) {
    setIncludedRoles(prev => {
      const next = new Set(prev);
      if (next.has(role)) next.delete(role);
      else next.add(role);
      return next;
    });
  }

  function toggleAllRoles() {
    if (includedRoles.size === marketData.length) {
      setIncludedRoles(new Set());
    } else {
      setIncludedRoles(new Set(marketData.map((md: any) => md.role_title)));
    }
  }

  const benchmarks: BenchmarkResult[] = useMemo(() => {
    return marketData.map((md: any) => {
      const role = md.role_title;
      const current = currentWages[role] || 0;
      const hc = headcounts[role] || 0;
      const low = md.hourly_low || 0;
      const median = md.hourly_median || 0;
      const high = md.hourly_high || 0;
      const hasData = current > 0 && hc > 0;

      let percentile = 0;
      if (current <= low) percentile = 0;
      else if (current >= high) percentile = 100;
      else if (current <= median) percentile = ((current - low) / (median - low)) * 50;
      else percentile = 50 + ((current - median) / (high - median)) * 50;

      const status: "below" | "competitive" | "above" | "empty" =
        !hasData ? "empty" :
        percentile < 35 ? "below" : percentile > 70 ? "above" : "competitive";

      const gap = hasData ? (current - median) * 2080 * hc : 0;

      return { role, currentWage: current, marketLow: low, marketMedian: median, marketHigh: high, percentile: Math.round(percentile), status, gap, hasData };
    });
  }, [marketData, currentWages, headcounts]);

  // Only count included roles for summary
  const includedBenchmarks = benchmarks.filter(b => includedRoles.has(b.role));
  const activeBenchmarks = includedBenchmarks.filter(b => b.hasData);
  const totalAnnualGap = activeBenchmarks.reduce((s, b) => s + b.gap, 0);
  const belowCount = activeBenchmarks.filter(b => b.status === "below").length;
  const competitiveCount = activeBenchmarks.filter(b => b.status === "competitive").length;
  const aboveCount = activeBenchmarks.filter(b => b.status === "above").length;
  const totalHeadcount = includedBenchmarks.reduce((s, b) => s + (headcounts[b.role] || 0), 0);

  const providerLabel = selectedProvider ? PROVIDER_TYPE_CONFIG[selectedProvider]?.shortLabel || selectedProvider : "your agency";

  // Generate per-role recommendation text
  const belowMarketRoles = activeBenchmarks.filter(b => b.status === "below");
  const belowRoleDetails = belowMarketRoles.map(b => {
    const raiseNeeded = (b.marketMedian - b.currentWage).toFixed(2);
    return `${b.role} is at $${b.currentWage.toFixed(2)} per hour, which is $${raiseNeeded} below the market median of $${b.marketMedian.toFixed(2)}`;
  }).join(". ");

  const recommendationScript = belowMarketRoles.length > 0
    ? ` Here are recommendations to become competitive: ${belowRoleDetails}. Consider raising base wages to at least the median, adding a signing bonus of $500 to $1,000, offering health insurance which adds roughly $6,000 in perceived value, or introducing shift differentials for nights and weekends.`
    : "";

  const ttsScript = `You selected ${providerLabel}. The Salary Benchmark Calculator is comparing your wages against Ohio market data for ${activeBenchmarks.length} roles. ${belowCount} ${belowCount === 1 ? "role is" : "roles are"} below market, ${competitiveCount} ${competitiveCount === 1 ? "is" : "are"} competitive, and ${aboveCount} ${aboveCount === 1 ? "is" : "are"} above market. Your total annual compensation gap versus median is $${Math.abs(totalAnnualGap).toLocaleString()} ${totalAnnualGap < 0 ? "below" : "above"} market across ${totalHeadcount} staff.${recommendationScript}`;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="py-3 px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-blue-600" />
              <CardTitle className="text-base">Salary Benchmark Calculator</CardTitle>
              {isDemoMode && <Badge variant="outline" className="text-[10px] bg-orange-100 text-orange-700 border-orange-300">Demo</Badge>}
            </div>
            <div className="flex items-center gap-1">
              {!isDemoMode && (
                <TooltipProvider delayDuration={0}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="ghost" size="sm" onClick={handleClearData} className="h-7 w-7 p-0">
                        <RotateCcw className="h-3.5 w-3.5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="text-xs px-2 py-1">Clear all data</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
              <TTSButton text={ttsScript} label="Listen" />
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0 pb-3 px-4">
          <p className="text-sm text-muted-foreground mb-2">
            See how your pay compares to Ohio market rates for each role.
          </p>
          <div className="bg-muted/50 border border-border rounded-lg p-2.5 mb-3 space-y-1.5">
            <p className="text-xs font-semibold flex items-center gap-1.5">
              <HelpCircle className="h-3.5 w-3.5 text-primary shrink-0" />
              How it works
            </p>
            <ol className="text-[11px] text-muted-foreground list-decimal list-inside space-y-0.5 pl-1">
              <li><strong>Pick your provider type</strong> below to load relevant roles</li>
              <li><strong>Check the roles</strong> you want to include in the analysis</li>
              <li><strong>Enter your hourly wage & headcount</strong> for each role</li>
              <li>See your <strong>market position</strong> — the colored bar shows where you fall between the lowest and highest market wages</li>
            </ol>
            <div className="flex items-start gap-1.5 pt-1 border-t border-border/60">
              <HelpCircle className="h-3 w-3 text-muted-foreground mt-0.5 shrink-0" />
              <p className="text-[10px] text-muted-foreground">
                <strong>What is "percentile"?</strong> It shows where your pay sits on a 0–100 scale relative to the market. 
                <span className="text-red-600 dark:text-red-400"> Below 35th = underpaying</span>, 
                <span className="text-emerald-600 dark:text-emerald-400"> 35th–70th = competitive</span>, 
                <span className="text-blue-600 dark:text-blue-400"> above 70th = above market</span>. 
                For example, "45th percentile" means you pay more than 45% of the market.
              </p>
            </div>
          </div>
          <ProviderTypeSelector
            selectedProvider={selectedProvider}
            onSelect={(id) => setSelectedProvider(id)}
          />
        </CardContent>
      </Card>

      {/* Summary Cards — only show when there's actual data */}
      {activeBenchmarks.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div className="border rounded-lg p-2.5 text-center">
            <p className="text-lg font-bold text-red-600">{belowCount}</p>
            <p className="text-[10px] text-muted-foreground">Below Market</p>
          </div>
          <div className="border rounded-lg p-2.5 text-center">
            <p className="text-lg font-bold text-emerald-600">{competitiveCount}</p>
            <p className="text-[10px] text-muted-foreground">Competitive</p>
          </div>
          <div className="border rounded-lg p-2.5 text-center">
            <p className="text-lg font-bold text-blue-600">{aboveCount}</p>
            <p className="text-[10px] text-muted-foreground">Above Market</p>
          </div>
          <div className="border rounded-lg p-2.5 text-center">
            <p className={`text-lg font-bold ${totalAnnualGap < 0 ? "text-red-600" : "text-emerald-600"}`}>
              {totalAnnualGap < 0 ? "-" : "+"}${Math.abs(totalAnnualGap).toLocaleString()}
            </p>
            <p className="text-[10px] text-muted-foreground">Annual Gap ({totalHeadcount} staff)</p>
          </div>
        </div>
      )}

      {/* Role Selection + Comparison */}
      {marketData.length > 0 && (
        <div className="space-y-2">
          {/* Select All toggle */}
          <div className="flex items-center gap-2 px-1">
            <Checkbox
              id="select-all"
              checked={includedRoles.size === marketData.length}
              onCheckedChange={toggleAllRoles}
            />
            <label htmlFor="select-all" className="text-xs text-muted-foreground cursor-pointer">
              {includedRoles.size === marketData.length ? "Deselect all" : "Select all"} ({marketData.length} positions)
            </label>
          </div>

          {benchmarks.map((b) => {
            const isIncluded = includedRoles.has(b.role);
            const isExpanded = expandedRoles.has(b.role);
            const statusConfig = {
              empty: { color: "text-muted-foreground", bg: "bg-muted/30", border: "border-border", icon: BarChart3 },
              below: { color: "text-red-600", bg: "bg-red-50 dark:bg-red-950/20", border: "border-red-200 dark:border-red-800", icon: TrendingDown },
              competitive: { color: "text-emerald-600", bg: "bg-emerald-50 dark:bg-emerald-950/20", border: "border-emerald-200 dark:border-emerald-800", icon: CheckCircle2 },
              above: { color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-950/20", border: "border-blue-200 dark:border-blue-800", icon: TrendingUp },
            }[b.status];

            const toggleExpanded = () => {
              setExpandedRoles(prev => {
                const next = new Set(prev);
                if (next.has(b.role)) next.delete(b.role);
                else next.add(b.role);
                return next;
              });
            };

            return (
              <Card key={b.role} className={`${isIncluded ? statusConfig.bg : "bg-muted/10 opacity-60"} ${statusConfig.border} transition-all`}>
                {/* Collapsed header — always visible */}
                <div
                  className="flex items-center justify-between py-2.5 px-4 cursor-pointer select-none"
                  onClick={toggleExpanded}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Checkbox
                      checked={isIncluded}
                      onCheckedChange={(e) => { toggleRole(b.role); }}
                      onClick={(e) => e.stopPropagation()}
                    />
                    <statusConfig.icon className={`h-4 w-4 ${statusConfig.color} shrink-0`} />
                    <span className="text-sm font-medium truncate">{b.role}</span>
                    {b.hasData && (
                      <TooltipProvider delayDuration={0}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Badge variant="outline" className={`text-[10px] cursor-help shrink-0 ${
                              b.status === "below" ? "bg-red-100 text-red-700 border-red-300" :
                              b.status === "competitive" ? "bg-emerald-100 text-emerald-700 border-emerald-300" :
                              b.status === "above" ? "bg-blue-100 text-blue-700 border-blue-300" :
                              ""
                            }`}>
                              {b.percentile}th pctl
                            </Badge>
                          </TooltipTrigger>
                          <TooltipContent side="left" className="text-[10px] max-w-[200px] px-2 py-1.5">
                            You pay more than {b.percentile}% of the market for this role.
                            {b.status === "below" && " Consider raising wages to reduce turnover."}
                            {b.status === "competitive" && " Your pay is in the competitive range."}
                            {b.status === "above" && " You're paying above most competitors."}
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    )}
                    {b.hasData && (
                      <span className={`text-[10px] font-bold shrink-0 hidden sm:inline ${b.gap < 0 ? "text-red-600" : b.gap > 0 ? "text-emerald-600" : "text-muted-foreground"}`}>
                        {b.gap < 0 ? "-" : b.gap > 0 ? "+" : ""}${Math.abs(b.gap).toLocaleString()}
                      </span>
                    )}
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0 ml-2" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0 ml-2" />
                  )}
                </div>

                {/* Expanded content */}
                {isExpanded && (
                  <CardContent className="pt-0 pb-3 px-4">
                    <div className="grid grid-cols-3 gap-2 mb-2">
                      <div className="space-y-1">
                        <label className="text-[10px] text-muted-foreground">Your $/hr</label>
                        <Input
                          type="number"
                          step="0.25"
                          value={currentWages[b.role] || ""}
                          onChange={(e) => setCurrentWages(prev => ({ ...prev, [b.role]: parseFloat(e.target.value) || 0 }))}
                          className="h-7 text-xs"
                          placeholder="0.00"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-muted-foreground">Headcount</label>
                        <Input
                          type="number"
                          value={headcounts[b.role] || ""}
                          onChange={(e) => setHeadcounts(prev => ({ ...prev, [b.role]: parseInt(e.target.value) || 0 }))}
                          className="h-7 text-xs"
                          placeholder="0"
                        />
                      </div>
                      <div className="text-right">
                        <label className="text-[10px] text-muted-foreground block">Annual Gap</label>
                        {b.hasData ? (
                          <span className={`text-xs font-bold ${b.gap < 0 ? "text-red-600" : b.gap > 0 ? "text-emerald-600" : ""}`}>
                            {b.gap < 0 ? "-" : b.gap > 0 ? "+" : ""}${Math.abs(b.gap).toLocaleString()}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </div>
                    </div>

                    {/* Wage Position Bar */}
                    <div className="relative h-6 bg-muted rounded-full overflow-hidden">
                      <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-red-400 via-amber-400 to-emerald-400 rounded-full" style={{ width: "100%" }} />
                      {b.currentWage > 0 && (
                        <div
                          className="absolute top-0 bottom-0 w-0.5 bg-foreground z-10"
                          style={{ left: `${Math.min(Math.max(b.percentile, 2), 98)}%` }}
                        >
                          <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-[9px] font-bold whitespace-nowrap">
                            ${b.currentWage.toFixed(2)}
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="flex justify-between text-[9px] text-muted-foreground mt-0.5">
                      <span>${b.marketLow.toFixed(2)}</span>
                      <span className="font-semibold">Median: ${b.marketMedian.toFixed(2)}</span>
                      <span>${b.marketHigh.toFixed(2)}</span>
                    </div>

                    {/* Below-market recommendation */}
                    {b.status === "below" && b.hasData && (
                      <div className="mt-2 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg p-2">
                        <div className="flex items-start gap-1.5">
                          <Lightbulb className="h-3.5 w-3.5 text-amber-600 mt-0.5 shrink-0" />
                          <div className="space-y-1">
                            <p className="text-[10px] font-semibold text-amber-800 dark:text-amber-300">How to become competitive</p>
                            <ul className="text-[10px] text-amber-700 dark:text-amber-400 space-y-0.5 list-disc list-inside">
                              <li>Raise base wage by <strong>${(b.marketMedian - b.currentWage).toFixed(2)}/hr</strong> to match market median (${b.marketMedian.toFixed(2)}/hr)</li>
                              <li>Add a <strong>$500–$1,000 signing bonus</strong> to attract candidates faster</li>
                              <li>Offer <strong>health insurance</strong> (+~$6,000 annual perceived value)</li>
                              <li>Introduce <strong>shift differentials</strong> ($1–$2/hr for nights/weekends)</li>
                              {b.gap < -10000 && <li>Consider <strong>tuition reimbursement</strong> to improve retention long-term</li>}
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {!selectedProvider && (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center">
            <BarChart3 className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Select a provider type to benchmark your wages</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
