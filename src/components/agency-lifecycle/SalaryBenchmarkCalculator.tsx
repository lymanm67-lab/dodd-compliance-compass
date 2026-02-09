import { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import {
  Calculator, DollarSign, TrendingUp, TrendingDown, AlertTriangle,
  CheckCircle2, Volume2, VolumeX, BarChart3
} from "lucide-react";
import { PROVIDER_TYPE_CONFIG, type ServiceProviderTypeId } from "@/constants/providerTypes";
import { DEMO_SALARY_RESULTS } from "@/data/demoKnowledgeLossData";
import { getPositionTemplates } from "@/data/positionTemplateData";
import { useDemo } from "@/contexts/DemoContext";
import { stopSpeaking } from "@/lib/speechUtils";
import { supabase } from "@/integrations/supabase/client";

const SERVICE_PROVIDER_IDS: ServiceProviderTypeId[] = [
  "icf", "group-home", "shared-living", "independent", "agency-nonmed",
  "home-health", "youth-housing", "money-manager", "medical-transport", "adult-day",
];

interface BenchmarkResult {
  role: string;
  currentWage: number;
  marketLow: number;
  marketMedian: number;
  marketHigh: number;
  percentile: number; // where current wage falls (0-100)
  status: "below" | "competitive" | "above";
  gap: number; // annual gap vs median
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
  const { isDemoMode } = useDemo();
  const [selectedProvider, setSelectedProvider] = useState<ServiceProviderTypeId | null>(isDemoMode ? "group-home" : null);
  const [currentWages, setCurrentWages] = useState<Record<string, number>>({});
  const [headcounts, setHeadcounts] = useState<Record<string, number>>({});
  const [marketData, setMarketData] = useState<any[]>([]);

  // Load market data from DB or demo
  useEffect(() => {
    if (!selectedProvider) return;
    if (isDemoMode) {
      setMarketData(DEMO_SALARY_RESULTS[selectedProvider] || []);
      // Auto-populate demo wages slightly below median
      const demoWages: Record<string, number> = {};
      const demoHeadcounts: Record<string, number> = {};
      (DEMO_SALARY_RESULTS[selectedProvider] || []).forEach(r => {
        demoWages[r.role_title] = Math.round((r.hourly_median * 0.9) * 100) / 100;
        demoHeadcounts[r.role_title] = Math.floor(Math.random() * 6) + 2;
      });
      setCurrentWages(demoWages);
      setHeadcounts(demoHeadcounts);
    } else {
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
      // Don't overwrite user-entered wages on re-load
    } else {
      // Fall back to template data
      const templates = getPositionTemplates(providerType);
      setMarketData(templates.map(t => ({
        role_title: t.title,
        hourly_low: t.hourlyRange.low,
        hourly_median: (t.hourlyRange.low + t.hourlyRange.high) / 2,
        hourly_high: t.hourlyRange.high,
      })));
    }
  }

  const benchmarks: BenchmarkResult[] = useMemo(() => {
    return marketData.map((md: any) => {
      const role = md.role_title;
      const current = currentWages[role] || 0;
      const low = md.hourly_low || 0;
      const median = md.hourly_median || 0;
      const high = md.hourly_high || 0;

      let percentile = 0;
      if (current <= low) percentile = 0;
      else if (current >= high) percentile = 100;
      else if (current <= median) percentile = ((current - low) / (median - low)) * 50;
      else percentile = 50 + ((current - median) / (high - median)) * 50;

      const status: "below" | "competitive" | "above" =
        percentile < 35 ? "below" : percentile > 70 ? "above" : "competitive";

      const gap = (current - median) * 2080 * (headcounts[role] || 1);

      return { role, currentWage: current, marketLow: low, marketMedian: median, marketHigh: high, percentile: Math.round(percentile), status, gap };
    });
  }, [marketData, currentWages, headcounts]);

  const totalAnnualGap = benchmarks.reduce((s, b) => s + b.gap, 0);
  const belowCount = benchmarks.filter(b => b.status === "below").length;
  const competitiveCount = benchmarks.filter(b => b.status === "competitive").length;
  const aboveCount = benchmarks.filter(b => b.status === "above").length;
  const totalHeadcount = Object.values(headcounts).reduce((s, h) => s + h, 0);

  const ttsScript = `The Salary Benchmark Calculator compares your current wages against market data for ${benchmarks.length} roles. ${belowCount} roles are below market, ${competitiveCount} are competitive, and ${aboveCount} are above market. Your total annual compensation gap versus median is $${Math.abs(totalAnnualGap).toLocaleString()} ${totalAnnualGap < 0 ? "below" : "above"} market.`;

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
            <TTSButton text={ttsScript} label="Listen" />
          </div>
        </CardHeader>
        <CardContent className="pt-0 pb-3 px-4">
          <p className="text-sm text-muted-foreground mb-3">
            Compare your wages against market data. Enter what you currently pay and see where you stand.
          </p>
          <div className="flex flex-wrap gap-1.5 mb-3">
            {SERVICE_PROVIDER_IDS.map((id) => {
              const cfg = PROVIDER_TYPE_CONFIG[id];
              return (
                <button
                  key={id}
                  onClick={() => setSelectedProvider(id)}
                  className={`text-xs px-2.5 py-1.5 rounded-full border transition-all ${
                    selectedProvider === id
                      ? `${cfg.bgColor} ${cfg.borderColor} ${cfg.color} font-semibold shadow-sm`
                      : "bg-muted/50 border-transparent text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {cfg.shortLabel}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      {benchmarks.length > 0 && (
        <>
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

          {/* Role-by-Role Comparison */}
          <div className="space-y-2">
            {benchmarks.map((b) => {
              const statusConfig = {
                below: { color: "text-red-600", bg: "bg-red-50 dark:bg-red-950/20", border: "border-red-200 dark:border-red-800", icon: TrendingDown },
                competitive: { color: "text-emerald-600", bg: "bg-emerald-50 dark:bg-emerald-950/20", border: "border-emerald-200 dark:border-emerald-800", icon: CheckCircle2 },
                above: { color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-950/20", border: "border-blue-200 dark:border-blue-800", icon: TrendingUp },
              }[b.status];

              return (
                <Card key={b.role} className={`${statusConfig.bg} ${statusConfig.border}`}>
                  <CardContent className="py-3 px-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <statusConfig.icon className={`h-4 w-4 ${statusConfig.color}`} />
                        <span className="text-sm font-medium">{b.role}</span>
                      </div>
                      <Badge variant="outline" className={`text-[10px] ${
                        b.status === "below" ? "bg-red-100 text-red-700 border-red-300" :
                        b.status === "competitive" ? "bg-emerald-100 text-emerald-700 border-emerald-300" :
                        "bg-blue-100 text-blue-700 border-blue-300"
                      }`}>
                        {b.percentile}th percentile
                      </Badge>
                    </div>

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
                        <span className={`text-xs font-bold ${b.gap < 0 ? "text-red-600" : b.gap > 0 ? "text-emerald-600" : ""}`}>
                          {b.gap < 0 ? "-" : b.gap > 0 ? "+" : ""}${Math.abs(b.gap).toLocaleString()}
                        </span>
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
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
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
