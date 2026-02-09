import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  Search, RefreshCw, TrendingUp, DollarSign, Volume2, VolumeX,
  ChevronDown, ChevronUp, Users, Send, CheckCircle2, AlertCircle,
  BarChart3
} from "lucide-react";
import { SalaryReportBuilder } from "@/components/agency-lifecycle/SalaryReportBuilder";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PROVIDER_TYPE_CONFIG, type ServiceProviderTypeId } from "@/constants/providerTypes";
import { stopSpeaking } from "@/lib/speechUtils";
import { useAuth } from "@/hooks/useAuth";
import { useDemo } from "@/contexts/DemoContext";
import { DEMO_SALARY_RESULTS } from "@/data/demoKnowledgeLossData";

interface SalaryResult {
  role_title: string;
  hourly_low: number;
  hourly_median: number;
  hourly_high: number;
  annual_low: number;
  annual_median: number;
  annual_high: number;
  experience_level?: string;
  education_requirement?: string;
  certifications?: string[];
  skills?: string[];
  confidence_score: number;
  source_details: string;
}

interface CachedData {
  data: SalaryResult[];
  scanned_at: string;
  source: string;
}

const SERVICE_PROVIDER_IDS: ServiceProviderTypeId[] = [
  "icf", "group-home", "shared-living", "independent", "agency-nonmed",
  "home-health", "youth-housing", "money-manager", "medical-transport", "adult-day",
];

const TTS_SCRIPT = `The Salary Scanner uses artificial intelligence to analyze current wage data from the Bureau of Labor Statistics, Indeed, Glassdoor, and Ohio Job and Family Services. Select your provider type and click Scan Latest Data to get current salary ranges for every role in your organization. You can also submit your own wage data to contribute to community benchmarks. Data is cached so you won't need to re-scan unless you want fresher numbers.`;

function TTSButton({ text, label }: { text: string; label: string }) {
  const [playing, setPlaying] = useState(false);
  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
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

function ConfidenceBadge({ score }: { score: number }) {
  if (score >= 0.8) return <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 text-[10px]">High</Badge>;
  if (score >= 0.5) return <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 text-[10px]">Medium</Badge>;
  return <Badge className="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 text-[10px]">Low</Badge>;
}

interface SalaryScannerProps {
  onMedianWageUpdate?: (wage: number) => void;
  initialProviderType?: ServiceProviderTypeId | null;
}

export function SalaryScanner({ onMedianWageUpdate, initialProviderType }: SalaryScannerProps) {
  const { user } = useAuth();
  const { isDemoMode } = useDemo();
  const [selectedProvider, setSelectedProvider] = useState<ServiceProviderTypeId | null>(initialProviderType ?? null);
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState<SalaryResult[]>([]);
  const [cachedAt, setCachedAt] = useState<string | null>(null);
  const [expandedRole, setExpandedRole] = useState<string | null>(null);
  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [submitData, setSubmitData] = useState({ role: "", hourlyWage: "", experience: "mid" });
  const [showReport, setShowReport] = useState(false);

  // Load cached data or demo data when provider changes
  useEffect(() => {
    if (selectedProvider) {
      if (isDemoMode) {
        const demoData = DEMO_SALARY_RESULTS[selectedProvider] || [];
        setResults(demoData);
        setCachedAt(new Date().toISOString());
        if (demoData.length > 0 && onMedianWageUpdate) {
          const avgMedian = demoData.reduce((s, r) => s + r.hourly_median, 0) / demoData.length;
          onMedianWageUpdate(Math.round(avgMedian * 100) / 100);
        }
      } else {
        loadCachedData(selectedProvider);
      }
    }
  }, [selectedProvider, isDemoMode]);

  async function loadCachedData(providerType: ServiceProviderTypeId) {
    const { data, error } = await supabase
      .from("salary_market_data")
      .select("*")
      .eq("provider_type", providerType)
      .order("role_title");

    if (!error && data && data.length > 0) {
      const mapped: SalaryResult[] = data.map((d: any) => ({
        role_title: d.role_title,
        hourly_low: d.hourly_low,
        hourly_median: d.hourly_median,
        hourly_high: d.hourly_high,
        annual_low: d.annual_low,
        annual_median: d.annual_median,
        annual_high: d.annual_high,
        experience_level: d.experience_level,
        education_requirement: d.education_requirement,
        certifications: d.certifications,
        skills: d.skills,
        confidence_score: d.confidence_score,
        source_details: d.source_details,
      }));
      setResults(mapped);
      setCachedAt(data[0].scanned_at);

      // Send median wage to parent
      if (onMedianWageUpdate && mapped.length > 0) {
        const avgMedian = mapped.reduce((s, r) => s + (r.hourly_median || 0), 0) / mapped.length;
        onMedianWageUpdate(Math.round(avgMedian * 100) / 100);
      }
    } else {
      setResults([]);
      setCachedAt(null);
    }
  }

  async function handleScan() {
    if (!selectedProvider) { toast.error("Select a provider type first"); return; }
    
    // In demo mode, simulate a scan with demo data
    if (isDemoMode) {
      setScanning(true);
      await new Promise(r => setTimeout(r, 1500)); // Simulate network delay
      const demoData = DEMO_SALARY_RESULTS[selectedProvider] || [];
      setResults(demoData);
      setCachedAt(new Date().toISOString());
      if (demoData.length > 0 && onMedianWageUpdate) {
        const avgMedian = demoData.reduce((s, r) => s + r.hourly_median, 0) / demoData.length;
        onMedianWageUpdate(Math.round(avgMedian * 100) / 100);
      }
      toast.success(`Demo: Loaded ${demoData.length} roles for ${PROVIDER_TYPE_CONFIG[selectedProvider].shortLabel}`);
      setScanning(false);
      return;
    }
    
    setScanning(true);
    try {
      const { data, error } = await supabase.functions.invoke("scan-salary-data", {
        body: { provider_type: selectedProvider, region: "Ohio" },
      });
      if (error) throw error;
      if (data?.error) {
        toast.error(data.error);
        return;
      }
      toast.success(`Scanned ${data.count} roles for ${PROVIDER_TYPE_CONFIG[selectedProvider].shortLabel}`);
      await loadCachedData(selectedProvider);
    } catch (e: any) {
      console.error("Scan error:", e);
      toast.error(e.message || "Failed to scan salary data");
    } finally {
      setScanning(false);
    }
  }

  async function handleSubmitSalary() {
    if (!selectedProvider || !submitData.role || !submitData.hourlyWage) {
      toast.error("Fill in role and hourly wage"); return;
    }
    const wage = parseFloat(submitData.hourlyWage);
    if (isNaN(wage)) { toast.error("Enter a valid wage"); return; }

    const record = {
      provider_type: selectedProvider,
      role_title: submitData.role,
      region: "Ohio",
      hourly_low: wage * 0.85,
      hourly_median: wage,
      hourly_high: wage * 1.15,
      annual_low: wage * 0.85 * 2080,
      annual_median: wage * 2080,
      annual_high: wage * 1.15 * 2080,
      source: "user_submission",
      source_details: "Community submission",
      confidence_score: 0.6,
      experience_level: submitData.experience,
      submitted_by: user?.id || null,
    };

    const { error } = await supabase.from("salary_market_data").insert([record]);
    if (error) { toast.error("Failed to submit"); console.error(error); return; }
    toast.success("Salary data submitted — thank you!");
    setSubmitData({ role: "", hourlyWage: "", experience: "mid" });
    setShowSubmitForm(false);
    await loadCachedData(selectedProvider);
  }

  const providerConfig = selectedProvider ? PROVIDER_TYPE_CONFIG[selectedProvider] : null;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="border rounded-lg p-4 bg-gradient-to-r from-emerald-500/10 to-cyan-500/10">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Search className="h-5 w-5 text-emerald-600" />
            <span className="font-semibold">Salary Intelligence Scanner</span>
          </div>
          <TTSButton text={TTS_SCRIPT} label="Listen" />
        </div>
        <p className="text-sm text-muted-foreground mb-3">
          {isDemoMode ? (
            <span className="flex items-center gap-1.5">
              <Badge variant="outline" className="text-[10px] bg-orange-100 text-orange-700 border-orange-300">Demo</Badge>
              Demo salary data loaded — scan any provider type to see sample results
            </span>
          ) : (
            "AI-powered salary analysis from BLS, Indeed, Glassdoor & Ohio JFS — select a provider type and scan for current market rates."
          )}
        </p>
        <div className="flex flex-wrap gap-1.5 mb-3">
          {SERVICE_PROVIDER_IDS.map((id) => {
            const cfg = PROVIDER_TYPE_CONFIG[id];
            const isSelected = selectedProvider === id;
            return (
              <button
                key={id}
                onClick={() => setSelectedProvider(id)}
                className={`text-xs px-2.5 py-1.5 rounded-full border transition-all ${
                  isSelected
                    ? `${cfg.bgColor} ${cfg.borderColor} ${cfg.color} font-semibold shadow-sm`
                    : "bg-muted/50 border-transparent text-muted-foreground hover:bg-muted"
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            onClick={handleScan}
            disabled={scanning || !selectedProvider}
            size="sm"
            className="gap-1.5"
          >
            {scanning ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
            {scanning ? "Scanning..." : "Scan Latest Data"}
          </Button>
          {results.length > 0 && selectedProvider && (
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => setShowReport(!showReport)}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              {showReport ? "Hide Report" : "Build Report"}
            </Button>
          )}
          {cachedAt && (
            <span className="text-xs text-muted-foreground">
              Last scanned: {new Date(cachedAt).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>

      {/* Results Table */}
      {results.length > 0 && providerConfig && (
        <Card>
          <CardHeader className="py-3 px-4">
            <CardTitle className="text-sm flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-emerald-600" />
              {providerConfig.shortLabel} Salary Data
              <Badge variant="outline" className="text-[10px] ml-auto">{results.length} roles</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">Role</TableHead>
                    <TableHead className="text-xs text-right">Low</TableHead>
                    <TableHead className="text-xs text-right font-semibold">Median</TableHead>
                    <TableHead className="text-xs text-right">High</TableHead>
                    <TableHead className="text-xs text-center">Confidence</TableHead>
                    <TableHead className="text-xs w-8"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {results.map((role) => {
                    const isExpanded = expandedRole === role.role_title;
                    return (
                      <>
                        <TableRow
                          key={role.role_title}
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => setExpandedRole(isExpanded ? null : role.role_title)}
                        >
                          <TableCell className="text-xs font-medium">{role.role_title}</TableCell>
                          <TableCell className="text-xs text-right text-muted-foreground">${role.hourly_low?.toFixed(2)}</TableCell>
                          <TableCell className="text-xs text-right font-semibold text-emerald-700 dark:text-emerald-400">${role.hourly_median?.toFixed(2)}</TableCell>
                          <TableCell className="text-xs text-right text-muted-foreground">${role.hourly_high?.toFixed(2)}</TableCell>
                          <TableCell className="text-center"><ConfidenceBadge score={role.confidence_score} /></TableCell>
                          <TableCell className="text-center">
                            {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                          </TableCell>
                        </TableRow>
                        {isExpanded && (
                          <TableRow key={`${role.role_title}-detail`}>
                            <TableCell colSpan={6} className="bg-muted/30 p-3">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                <div>
                                  <p className="font-semibold mb-1">Annual Range</p>
                                  <p className="text-muted-foreground">
                                    ${role.annual_low?.toLocaleString()} — <strong>${role.annual_median?.toLocaleString()}</strong> — ${role.annual_high?.toLocaleString()}
                                  </p>
                                </div>
                                {role.education_requirement && (
                                  <div>
                                    <p className="font-semibold mb-1">Education</p>
                                    <p className="text-muted-foreground">{role.education_requirement}</p>
                                  </div>
                                )}
                                {role.certifications && role.certifications.length > 0 && (
                                  <div>
                                    <p className="font-semibold mb-1">Certifications</p>
                                    <div className="flex flex-wrap gap-1">
                                      {role.certifications.map((c) => (
                                        <Badge key={c} variant="outline" className="text-[10px]">{c}</Badge>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                {role.skills && role.skills.length > 0 && (
                                  <div>
                                    <p className="font-semibold mb-1">Key Skills</p>
                                    <div className="flex flex-wrap gap-1">
                                      {role.skills.map((s) => (
                                        <Badge key={s} variant="secondary" className="text-[10px]">{s}</Badge>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                <div className="sm:col-span-2">
                                  <p className="font-semibold mb-1">Sources</p>
                                  <p className="text-muted-foreground">{role.source_details}</p>
                                </div>
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                      </>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Report Builder */}
      {showReport && results.length > 0 && selectedProvider && (
        <SalaryReportBuilder
          results={results}
          providerType={selectedProvider}
          scannedAt={cachedAt}
          onClose={() => setShowReport(false)}
        />
      )}

      {/* No data prompt */}
      {results.length === 0 && selectedProvider && !scanning && (
        <div className="border border-dashed rounded-lg p-6 text-center">
          <TrendingUp className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
          <p className="text-sm text-muted-foreground mb-2">
            No salary data cached for {providerConfig?.shortLabel}
          </p>
          <Button size="sm" onClick={handleScan} className="gap-1.5">
            <Search className="h-3.5 w-3.5" />
            Scan Now
          </Button>
        </div>
      )}

      {/* User Submission */}
      {selectedProvider && (
        <div className="border rounded-lg p-3 bg-card">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium">Submit Your Salary Data</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs"
              onClick={() => setShowSubmitForm(!showSubmitForm)}
            >
              {showSubmitForm ? "Cancel" : "Contribute"}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mb-2">
            Help build community benchmarks — your submission is anonymous and strengthens salary accuracy for all providers.
          </p>
          {showSubmitForm && (
            <div className="flex flex-wrap gap-2 mt-2">
              <Input
                placeholder="Role title"
                value={submitData.role}
                onChange={(e) => setSubmitData({ ...submitData, role: e.target.value })}
                className="h-8 text-xs w-36"
              />
              <Input
                placeholder="Hourly wage"
                type="number"
                value={submitData.hourlyWage}
                onChange={(e) => setSubmitData({ ...submitData, hourlyWage: e.target.value })}
                className="h-8 text-xs w-28"
              />
              <select
                value={submitData.experience}
                onChange={(e) => setSubmitData({ ...submitData, experience: e.target.value })}
                className="h-8 text-xs rounded border bg-background px-2"
              >
                <option value="entry">Entry</option>
                <option value="mid">Mid</option>
                <option value="senior">Senior</option>
              </select>
              <Button size="sm" className="h-8 text-xs gap-1" onClick={handleSubmitSalary}>
                <Send className="h-3 w-3" /> Submit
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Data Sources */}
      <div className="bg-muted/30 border rounded-lg p-3">
        <div className="flex items-start gap-2">
          <AlertCircle className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
          <div className="text-xs text-muted-foreground">
            <p className="font-medium mb-1">Data Sources</p>
            <p>
              Salary estimates are synthesized from <strong>Bureau of Labor Statistics</strong> (OES, QCEW), <strong>Indeed</strong> job postings,{" "}
              <strong>Glassdoor</strong> salary reports, <strong>Ohio JFS</strong> labor market data, and community submissions.
              Confidence scores reflect data availability — higher scores mean more source agreement.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
