import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { 
  DollarSign, TrendingUp, TrendingDown, MapPin, Users, 
  FileText, Download, BarChart3, CheckCircle2, Lock,
  Building2, Percent, Clock, FlaskConical, Briefcase,
  UserPlus, UserMinus, GraduationCap, Heart, Award
} from "lucide-react";
import { useSubscription } from "@/hooks/useSubscription";
import { useAuth } from "@/hooks/useAuth";
import { useDemo } from "@/contexts/DemoContext";
import { InPageUpgradeCTA } from "@/components/InPageUpgradeCTA";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const OHIO_REGIONS = [
  { value: "northeast", label: "Northeast Ohio", counties: ["Cuyahoga", "Summit", "Stark", "Lake", "Lorain", "Medina", "Portage", "Geauga"] },
  { value: "northwest", label: "Northwest Ohio", counties: ["Lucas", "Wood", "Ottawa", "Sandusky", "Erie", "Hancock", "Seneca"] },
  { value: "central", label: "Central Ohio", counties: ["Franklin", "Delaware", "Licking", "Fairfield", "Pickaway", "Madison", "Union"] },
  { value: "southwest", label: "Southwest Ohio", counties: ["Hamilton", "Butler", "Warren", "Montgomery", "Greene", "Clark", "Miami"] },
  { value: "southeast", label: "Southeast Ohio", counties: ["Athens", "Hocking", "Vinton", "Meigs", "Washington", "Morgan", "Perry"] },
];

const OHIO_COUNTIES = OHIO_REGIONS.flatMap(r => r.counties).sort();

const BENEFITS_OPTIONS = [
  { id: "health_insurance", label: "Health Insurance" },
  { id: "dental_vision", label: "Dental/Vision" },
  { id: "pto", label: "Paid Time Off" },
  { id: "retirement_401k", label: "401(k)/Retirement" },
  { id: "tuition_reimbursement", label: "Tuition Reimbursement" },
  { id: "certification_bonus", label: "Certification Bonuses" },
  { id: "shift_differential", label: "Shift Differential Pay" },
  { id: "mileage_reimbursement", label: "Mileage Reimbursement" },
];

const SERVICE_TYPE_OPTIONS = [
  { id: "homemaker_personal_care", label: "Homemaker/Personal Care (HPC)" },
  { id: "adult_day_array", label: "Adult Day Array" },
  { id: "residential", label: "Residential Services" },
  { id: "vocational", label: "Vocational Habilitation" },
  { id: "supported_employment", label: "Supported Employment" },
  { id: "respite", label: "Respite" },
  { id: "transportation", label: "Non-Medical Transportation" },
  { id: "remote_supports", label: "Remote Supports" },
];

const TENURE_LABELS = [
  { key: "turnover_0_3mo", label: "0–3 months" },
  { key: "turnover_4_12mo", label: "4–12 months" },
  { key: "turnover_13_24mo", label: "13–24 months" },
  { key: "turnover_24plus_mo", label: "24+ months" },
] as const;

interface SurveyFormData {
  county: string;
  region: string;
  hourlyWageMin: number;
  hourlyWageMax: number;
  hourlyWageAvg: number;
  staffCount: number;
  turnoverRate: number;
  yearsInOperation: number;
  benefitsOffered: string[];
  healthInsurance: boolean;
  paidTimeOff: boolean;
  retirementPlan: boolean;
  // DODD-aligned: Workforce Composition
  fullTimeDspCount: number | null;
  partTimeDspCount: number | null;
  vacancyCount: number | null;
  // DODD-aligned: Wage Detail (annual totals)
  regularHoursTotal: number | null;
  regularWagesTotal: number | null;
  overtimeHoursTotal: number | null;
  overtimeWagesTotal: number | null;
  trainingHoursTotal: number | null;
  trainingWagesTotal: number | null;
  ptoHoursTotal: number | null;
  ptoWagesTotal: number | null;
  // DODD-aligned: Turnover by Tenure
  turnover0_3mo: number | null;
  turnover4_12mo: number | null;
  turnover13_24mo: number | null;
  turnover24plusMo: number | null;
  // DODD-aligned: Classification
  w2DspCount: number | null;
  contractor1099Count: number | null;
  serviceTypes: string[];
  // DODD-aligned: Financial Metrics
  signOnBonusAmt: number | null;
  retentionBonusAmt: number | null;
  referralBonusAmt: number | null;
  fringeCostPerDsp: number | null;
  payrollTaxPct: number | null;
  workersCompPct: number | null;
}

interface BenchmarkData {
  region: string;
  county: string | null;
  avg_hourly_wage: number;
  median_hourly_wage: number;
  min_hourly_wage: number;
  max_hourly_wage: number;
  percentile_25: number | null;
  percentile_75: number | null;
  avg_turnover_rate: number | null;
  health_insurance_pct: number | null;
  pto_pct: number | null;
  retirement_pct: number | null;
  sample_size: number;
}

// Demo benchmark data for demo mode
const DEMO_BENCHMARKS: Record<string, BenchmarkData> = {
  "central": {
    region: "central", county: null, avg_hourly_wage: 17.25, median_hourly_wage: 16.75,
    min_hourly_wage: 14.50, max_hourly_wage: 22.00, percentile_25: 15.50, percentile_75: 18.75,
    avg_turnover_rate: 38, health_insurance_pct: 62, pto_pct: 78, retirement_pct: 45, sample_size: 127,
  },
  "northeast": {
    region: "northeast", county: null, avg_hourly_wage: 17.85, median_hourly_wage: 17.25,
    min_hourly_wage: 15.00, max_hourly_wage: 23.50, percentile_25: 16.00, percentile_75: 19.50,
    avg_turnover_rate: 35, health_insurance_pct: 68, pto_pct: 82, retirement_pct: 52, sample_size: 156,
  },
  "southwest": {
    region: "southwest", county: null, avg_hourly_wage: 17.50, median_hourly_wage: 17.00,
    min_hourly_wage: 14.75, max_hourly_wage: 22.50, percentile_25: 15.75, percentile_75: 19.00,
    avg_turnover_rate: 36, health_insurance_pct: 65, pto_pct: 80, retirement_pct: 48, sample_size: 142,
  },
  "northwest": {
    region: "northwest", county: null, avg_hourly_wage: 16.75, median_hourly_wage: 16.25,
    min_hourly_wage: 14.25, max_hourly_wage: 21.00, percentile_25: 15.25, percentile_75: 18.25,
    avg_turnover_rate: 40, health_insurance_pct: 58, pto_pct: 75, retirement_pct: 42, sample_size: 98,
  },
  "southeast": {
    region: "southeast", county: null, avg_hourly_wage: 16.25, median_hourly_wage: 15.75,
    min_hourly_wage: 14.00, max_hourly_wage: 20.00, percentile_25: 14.75, percentile_75: 17.50,
    avg_turnover_rate: 42, health_insurance_pct: 52, pto_pct: 70, retirement_pct: 38, sample_size: 76,
  },
};

const DEMO_ALL_BENCHMARKS: BenchmarkData[] = Object.values(DEMO_BENCHMARKS);

/** Collapsible survey section */
function SurveySection({ title, icon: Icon, badge, children, defaultOpen = true }: {
  title: string; icon: React.ElementType; badge?: string; children: React.ReactNode; defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border rounded-lg bg-card overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="flex items-center justify-between w-full p-4 text-left hover:bg-muted/50 transition-colors"
      >
        <h4 className="font-medium flex items-center gap-2 text-sm">
          <Icon className="h-4 w-4 text-primary" />
          {title}
        </h4>
        <div className="flex items-center gap-2">
          {badge && <Badge variant="outline" className="text-xs">{badge}</Badge>}
          <span className="text-muted-foreground text-xs">{open ? "▾" : "▸"}</span>
        </div>
      </button>
      {open && <div className="px-4 pb-4 space-y-3">{children}</div>}
    </div>
  );
}

/** Currency input helper */
function CurrencyInput({ value, onChange, label, placeholder }: {
  value: number | null; onChange: (v: number | null) => void; label?: string; placeholder?: string;
}) {
  return (
    <div className="space-y-1">
      {label && <Label className="text-xs">{label}</Label>}
      <div className="relative">
        <span className="absolute left-3 top-2.5 text-muted-foreground text-sm">$</span>
        <Input
          type="number"
          step="0.01"
          placeholder={placeholder}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value ? parseFloat(e.target.value) : null)}
          className="pl-7"
        />
      </div>
    </div>
  );
}

/** Number input helper */
function NumInput({ value, onChange, label, placeholder, suffix }: {
  value: number | null; onChange: (v: number | null) => void; label?: string; placeholder?: string; suffix?: string;
}) {
  return (
    <div className="space-y-1">
      {label && <Label className="text-xs">{label}</Label>}
      <div className="relative">
        <Input
          type="number"
          step="1"
          placeholder={placeholder}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value ? parseFloat(e.target.value) : null)}
          className={suffix ? "pr-8" : ""}
        />
        {suffix && <span className="absolute right-3 top-2.5 text-muted-foreground text-xs">{suffix}</span>}
      </div>
    </div>
  );
}

export function DSPCompensationSurvey() {
  const { user } = useAuth();
  const { hasFeatureAccess, tier } = useSubscription();
  const { isDemoMode } = useDemo();
  const queryClient = useQueryClient();
  
  const hasBasicReport = isDemoMode || hasFeatureAccess("dsp_compensation_basic") || tier !== "free";
  const hasFullAnalytics = isDemoMode || hasFeatureAccess("dsp_compensation_full") || ["professional", "agency", "enterprise"].includes(tier);
  
  const [activeTab, setActiveTab] = useState("submit");
  const [submitted, setSubmitted] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState<string>("");
  const [selectedCounty, setSelectedCounty] = useState<string>("");
  
  const [formData, setFormData] = useState<SurveyFormData>({
    county: "",
    region: "",
    hourlyWageMin: 14,
    hourlyWageMax: 20,
    hourlyWageAvg: 16.50,
    staffCount: 10,
    turnoverRate: 35,
    yearsInOperation: 5,
    benefitsOffered: [],
    healthInsurance: false,
    paidTimeOff: true,
    retirementPlan: false,
    // DODD fields — all optional
    fullTimeDspCount: null,
    partTimeDspCount: null,
    vacancyCount: null,
    regularHoursTotal: null,
    regularWagesTotal: null,
    overtimeHoursTotal: null,
    overtimeWagesTotal: null,
    trainingHoursTotal: null,
    trainingWagesTotal: null,
    ptoHoursTotal: null,
    ptoWagesTotal: null,
    turnover0_3mo: null,
    turnover4_12mo: null,
    turnover13_24mo: null,
    turnover24plusMo: null,
    w2DspCount: null,
    contractor1099Count: null,
    serviceTypes: [],
    signOnBonusAmt: null,
    retentionBonusAmt: null,
    referralBonusAmt: null,
    fringeCostPerDsp: null,
    payrollTaxPct: null,
    workersCompPct: null,
  });

  const setField = <K extends keyof SurveyFormData>(key: K, val: SurveyFormData[K]) =>
    setFormData(prev => ({ ...prev, [key]: val }));

  // Auto-populate demo data when demo mode is enabled
  useEffect(() => {
    if (isDemoMode) {
      setActiveTab("report");
      setSubmitted(true);
      setSelectedRegion("central");
      setSelectedCounty("all");
      setFormData(prev => ({
        ...prev,
        county: "Franklin",
        region: "central",
        benefitsOffered: ["health_insurance", "pto", "retirement_401k"],
        healthInsurance: true,
        retirementPlan: true,
      }));
    }
  }, [isDemoMode]);

  // Fetch benchmarks
  const { data: benchmarks, isLoading: loadingBenchmarks } = useQuery({
    queryKey: ["dsp-benchmarks", selectedRegion, selectedCounty, isDemoMode],
    queryFn: async () => {
      if (isDemoMode) {
        return DEMO_BENCHMARKS[selectedRegion] || DEMO_BENCHMARKS["central"];
      }
      let query = supabase
        .from("dsp_compensation_benchmarks")
        .select("*")
        .order("computed_at", { ascending: false });
      if (selectedCounty && selectedCounty !== "all") {
        query = query.eq("county", selectedCounty);
      } else if (selectedRegion) {
        query = query.eq("region", selectedRegion).is("county", null);
      }
      const { data, error } = await query.limit(1);
      if (error) throw error;
      return data?.[0] as BenchmarkData | undefined;
    },
    enabled: (!!selectedRegion || !!selectedCounty) || isDemoMode,
  });

  // Fetch all regional benchmarks for comparison
  const { data: allBenchmarks } = useQuery({
    queryKey: ["dsp-benchmarks-all", isDemoMode],
    queryFn: async () => {
      if (isDemoMode) return DEMO_ALL_BENCHMARKS;
      const { data, error } = await supabase
        .from("dsp_compensation_benchmarks")
        .select("*")
        .is("county", null)
        .order("region");
      if (error) throw error;
      return data as BenchmarkData[];
    },
    enabled: hasFullAnalytics || isDemoMode,
  });

  // Submit survey mutation
  const submitSurvey = useMutation({
    mutationFn: async (data: SurveyFormData) => {
      const { error } = await supabase
        .from("dsp_compensation_surveys")
        .insert({
          county: data.county,
          region: data.region,
          hourly_wage_min: data.hourlyWageMin,
          hourly_wage_max: data.hourlyWageMax,
          hourly_wage_avg: data.hourlyWageAvg,
          staff_count: data.staffCount,
          turnover_rate: data.turnoverRate,
          years_in_operation: data.yearsInOperation,
          benefits_offered: data.benefitsOffered,
          health_insurance: data.healthInsurance,
          paid_time_off: data.paidTimeOff,
          retirement_plan: data.retirementPlan,
          user_id: user?.id || null,
          // DODD-aligned fields
          full_time_dsp_count: data.fullTimeDspCount,
          part_time_dsp_count: data.partTimeDspCount,
          vacancy_count: data.vacancyCount,
          regular_hours_total: data.regularHoursTotal,
          regular_wages_total: data.regularWagesTotal,
          overtime_hours_total: data.overtimeHoursTotal,
          overtime_wages_total: data.overtimeWagesTotal,
          training_hours_total: data.trainingHoursTotal,
          training_wages_total: data.trainingWagesTotal,
          pto_hours_total: data.ptoHoursTotal,
          pto_wages_total: data.ptoWagesTotal,
          turnover_0_3mo: data.turnover0_3mo,
          turnover_4_12mo: data.turnover4_12mo,
          turnover_13_24mo: data.turnover13_24mo,
          turnover_24plus_mo: data.turnover24plusMo,
          w2_dsp_count: data.w2DspCount,
          contractor_1099_count: data.contractor1099Count,
          service_types: data.serviceTypes.length > 0 ? data.serviceTypes : null,
          sign_on_bonus_amt: data.signOnBonusAmt,
          retention_bonus_amt: data.retentionBonusAmt,
          referral_bonus_amt: data.referralBonusAmt,
          fringe_cost_per_dsp: data.fringeCostPerDsp,
          payroll_tax_pct: data.payrollTaxPct,
          workers_comp_pct: data.workersCompPct,
        } as any);
      if (error) throw error;
    },
    onSuccess: () => {
      setSubmitted(true);
      setActiveTab("report");
      setSelectedRegion(formData.region);
      setSelectedCounty(formData.county);
      toast.success("Survey submitted! View your benchmark report below.");
      queryClient.invalidateQueries({ queryKey: ["dsp-benchmarks"] });
    },
    onError: (error) => {
      toast.error("Failed to submit survey: " + error.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.county || !formData.region) {
      toast.error("Please select your county and region");
      return;
    }
    submitSurvey.mutate(formData);
  };

  const handleBenefitToggle = (benefitId: string) => {
    setFormData(prev => ({
      ...prev,
      benefitsOffered: prev.benefitsOffered.includes(benefitId)
        ? prev.benefitsOffered.filter(b => b !== benefitId)
        : [...prev.benefitsOffered, benefitId],
    }));
  };

  const handleServiceTypeToggle = (typeId: string) => {
    setFormData(prev => ({
      ...prev,
      serviceTypes: prev.serviceTypes.includes(typeId)
        ? prev.serviceTypes.filter(t => t !== typeId)
        : [...prev.serviceTypes, typeId],
    }));
  };

  const getComparisonColor = (value: number, benchmark: number, higherIsBetter: boolean = true) => {
    const diff = higherIsBetter ? value - benchmark : benchmark - value;
    if (diff >= 0) return "text-green-600";
    if (diff > -2) return "text-amber-600";
    return "text-red-600";
  };

  const getComparisonIcon = (value: number, benchmark: number, higherIsBetter: boolean = true) => {
    const diff = higherIsBetter ? value - benchmark : benchmark - value;
    return diff >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />;
  };

  return (
    <Card className="border-blue-500/20 bg-gradient-to-br from-blue-500/5 to-cyan-500/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <DollarSign className="h-5 w-5 text-blue-600" />
          DSP Compensation Survey & Benchmarks
          <Badge variant="secondary" className="ml-2">DODD-Aligned</Badge>
        </CardTitle>
        <CardDescription>
          Aligned with the Ohio DODD CY2024 DSP Compensation Survey. 
          Compare your DSP wages, workforce composition, and benefits against Ohio regional averages.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid grid-cols-3 w-full">
            <TabsTrigger value="submit" className="text-xs sm:text-sm">
              <FileText className="h-4 w-4 mr-1 hidden sm:inline" />
              Submit Data
            </TabsTrigger>
            <TabsTrigger value="report" className="text-xs sm:text-sm">
              <BarChart3 className="h-4 w-4 mr-1 hidden sm:inline" />
              My Report
            </TabsTrigger>
            <TabsTrigger value="compare" className="text-xs sm:text-sm">
              <MapPin className="h-4 w-4 mr-1 hidden sm:inline" />
              Regional View
            </TabsTrigger>
          </TabsList>

          {/* Submit Survey Tab */}
          <TabsContent value="submit" className="space-y-4">
            {submitted ? (
              <div className="text-center py-8">
                <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Thank You!</h3>
                <p className="text-muted-foreground mb-4">
                  Your data helps build accurate Ohio compensation benchmarks.
                </p>
                <Button onClick={() => setActiveTab("report")}>
                  View Your Benchmark Report
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="p-3 rounded-lg bg-accent/10 border border-accent/20 text-sm text-muted-foreground">
                  <p className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-accent shrink-0" />
                    <span>
                      Fields marked with <strong className="text-foreground">*</strong> are required. 
                      DODD-aligned sections are optional but help build richer benchmarks.
                    </span>
                  </p>
                </div>

                {/* === Section 1: Location (Required) === */}
                <SurveySection title="Location" icon={MapPin} badge="Required">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Region *</Label>
                      <Select 
                        value={formData.region} 
                        onValueChange={(v) => setField("region", v)}
                      >
                        <SelectTrigger><SelectValue placeholder="Select region" /></SelectTrigger>
                        <SelectContent>
                          {OHIO_REGIONS.map(r => (
                            <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>County *</Label>
                      <Select 
                        value={formData.county} 
                        onValueChange={(v) => setField("county", v)}
                        disabled={!formData.region}
                      >
                        <SelectTrigger><SelectValue placeholder="Select county" /></SelectTrigger>
                        <SelectContent>
                          {OHIO_REGIONS.find(r => r.value === formData.region)?.counties.map(c => (
                            <SelectItem key={c} value={c}>{c}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </SurveySection>

                {/* === Section 2: DSP Hourly Wages (Required) === */}
                <SurveySection title="DSP Hourly Wages" icon={DollarSign} badge="Required">
                  <div className="grid grid-cols-3 gap-4">
                    <CurrencyInput label="Minimum *" value={formData.hourlyWageMin} onChange={v => setField("hourlyWageMin", v ?? 0)} />
                    <CurrencyInput label="Average *" value={formData.hourlyWageAvg} onChange={v => setField("hourlyWageAvg", v ?? 0)} />
                    <CurrencyInput label="Maximum *" value={formData.hourlyWageMax} onChange={v => setField("hourlyWageMax", v ?? 0)} />
                  </div>
                </SurveySection>

                {/* === Section 3: Workforce Composition (DODD) === */}
                <SurveySection title="Workforce Composition" icon={Users} badge="DODD" defaultOpen={false}>
                  <p className="text-xs text-muted-foreground mb-2">Per the DODD CY2024 survey: report FT/PT split and current vacancies.</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <NumInput label="Full-Time DSPs" value={formData.fullTimeDspCount} onChange={v => setField("fullTimeDspCount", v)} placeholder="e.g. 25" />
                    <NumInput label="Part-Time DSPs" value={formData.partTimeDspCount} onChange={v => setField("partTimeDspCount", v)} placeholder="e.g. 12" />
                    <NumInput label="Total Staff" value={formData.staffCount} onChange={v => setField("staffCount", v ?? 0)} placeholder="e.g. 37" />
                    <NumInput label="Open Vacancies" value={formData.vacancyCount} onChange={v => setField("vacancyCount", v)} placeholder="e.g. 5" />
                  </div>
                </SurveySection>

                {/* === Section 4: Annual Wage Detail (DODD) === */}
                <SurveySection title="Annual Wage Detail" icon={Briefcase} badge="DODD" defaultOpen={false}>
                  <p className="text-xs text-muted-foreground mb-2">
                    DODD calculates average hourly wage from annual totals: (Regular + OT + Training + PTO wages) ÷ (Regular + OT + Training + PTO hours).
                  </p>
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                      <NumInput label="Regular Hours (Annual Total)" value={formData.regularHoursTotal} onChange={v => setField("regularHoursTotal", v)} placeholder="e.g. 52000" />
                      <CurrencyInput label="Regular Wages (Annual Total)" value={formData.regularWagesTotal} onChange={v => setField("regularWagesTotal", v)} placeholder="e.g. 884000" />
                    </div>
                    <Separator />
                    <div className="grid grid-cols-2 gap-4">
                      <NumInput label="Overtime Hours (Annual Total)" value={formData.overtimeHoursTotal} onChange={v => setField("overtimeHoursTotal", v)} placeholder="e.g. 3200" />
                      <CurrencyInput label="Overtime Wages (Annual Total)" value={formData.overtimeWagesTotal} onChange={v => setField("overtimeWagesTotal", v)} placeholder="e.g. 76800" />
                    </div>
                    <Separator />
                    <div className="grid grid-cols-2 gap-4">
                      <NumInput label="Training Hours (Annual Total)" value={formData.trainingHoursTotal} onChange={v => setField("trainingHoursTotal", v)} placeholder="e.g. 1500" />
                      <CurrencyInput label="Training Wages (Annual Total)" value={formData.trainingWagesTotal} onChange={v => setField("trainingWagesTotal", v)} placeholder="e.g. 24000" />
                    </div>
                    <Separator />
                    <div className="grid grid-cols-2 gap-4">
                      <NumInput label="PTO Hours (Annual Total)" value={formData.ptoHoursTotal} onChange={v => setField("ptoHoursTotal", v)} placeholder="e.g. 2400" />
                      <CurrencyInput label="PTO Wages (Annual Total)" value={formData.ptoWagesTotal} onChange={v => setField("ptoWagesTotal", v)} placeholder="e.g. 39600" />
                    </div>
                    {/* Computed wage preview */}
                    {formData.regularHoursTotal && formData.regularWagesTotal && (
                      <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                        <p className="text-xs font-medium text-foreground">
                          Computed Avg Hourly Wage: $
                          {(
                            ((formData.regularWagesTotal || 0) + (formData.overtimeWagesTotal || 0) + (formData.trainingWagesTotal || 0) + (formData.ptoWagesTotal || 0)) /
                            ((formData.regularHoursTotal || 1) + (formData.overtimeHoursTotal || 0) + (formData.trainingHoursTotal || 0) + (formData.ptoHoursTotal || 0))
                          ).toFixed(2)}
                          <span className="text-muted-foreground ml-2">(DODD method)</span>
                        </p>
                      </div>
                    )}
                  </div>
                </SurveySection>

                {/* === Section 5: Turnover by Tenure (DODD) === */}
                <SurveySection title="Turnover by Tenure Band" icon={UserMinus} badge="DODD" defaultOpen={false}>
                  <p className="text-xs text-muted-foreground mb-2">
                    How many DSPs separated by length of employment during the reporting period?
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <NumInput label="0–3 months" value={formData.turnover0_3mo} onChange={v => setField("turnover0_3mo", v)} placeholder="0" />
                    <NumInput label="4–12 months" value={formData.turnover4_12mo} onChange={v => setField("turnover4_12mo", v)} placeholder="0" />
                    <NumInput label="13–24 months" value={formData.turnover13_24mo} onChange={v => setField("turnover13_24mo", v)} placeholder="0" />
                    <NumInput label="24+ months" value={formData.turnover24plusMo} onChange={v => setField("turnover24plusMo", v)} placeholder="0" />
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div className="space-y-1">
                      <Label className="text-xs flex items-center gap-1">
                        <Percent className="h-3 w-3" /> Overall Turnover Rate %
                      </Label>
                      <Input
                        type="number"
                        value={formData.turnoverRate}
                        onChange={(e) => setField("turnoverRate", parseFloat(e.target.value) || 0)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs flex items-center gap-1">
                        <Clock className="h-3 w-3" /> Years Operating
                      </Label>
                      <Input
                        type="number"
                        value={formData.yearsInOperation}
                        onChange={(e) => setField("yearsInOperation", parseInt(e.target.value) || 0)}
                      />
                    </div>
                  </div>
                </SurveySection>

                {/* === Section 6: Worker Classification & Service Types (DODD) === */}
                <SurveySection title="Classification & Service Types" icon={GraduationCap} badge="DODD" defaultOpen={false}>
                  <div className="grid grid-cols-2 gap-4 mb-3">
                    <NumInput label="W-2 Employees" value={formData.w2DspCount} onChange={v => setField("w2DspCount", v)} placeholder="e.g. 30" />
                    <NumInput label="1099 Contractors" value={formData.contractor1099Count} onChange={v => setField("contractor1099Count", v)} placeholder="e.g. 5" />
                  </div>
                  <Separator />
                  <div className="mt-3">
                    <Label className="text-xs mb-2 block">Service Types Provided</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {SERVICE_TYPE_OPTIONS.map(svc => (
                        <div key={svc.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={`svc-${svc.id}`}
                            checked={formData.serviceTypes.includes(svc.id)}
                            onCheckedChange={() => handleServiceTypeToggle(svc.id)}
                          />
                          <Label htmlFor={`svc-${svc.id}`} className="text-xs cursor-pointer">{svc.label}</Label>
                        </div>
                      ))}
                    </div>
                  </div>
                </SurveySection>

                {/* === Section 7: Financial Metrics (DODD) === */}
                <SurveySection title="Bonuses & Financial Metrics" icon={Award} badge="DODD" defaultOpen={false}>
                  <p className="text-xs text-muted-foreground mb-2">Incentive amounts and cost-of-employment metrics per the DODD survey.</p>
                  <div className="grid grid-cols-3 gap-4">
                    <CurrencyInput label="Sign-On Bonus (avg)" value={formData.signOnBonusAmt} onChange={v => setField("signOnBonusAmt", v)} placeholder="e.g. 500" />
                    <CurrencyInput label="Retention Bonus (avg)" value={formData.retentionBonusAmt} onChange={v => setField("retentionBonusAmt", v)} placeholder="e.g. 750" />
                    <CurrencyInput label="Referral Bonus (avg)" value={formData.referralBonusAmt} onChange={v => setField("referralBonusAmt", v)} placeholder="e.g. 250" />
                  </div>
                  <Separator />
                  <div className="grid grid-cols-3 gap-4 mt-3">
                    <CurrencyInput label="Fringe Cost / DSP (annual)" value={formData.fringeCostPerDsp} onChange={v => setField("fringeCostPerDsp", v)} placeholder="e.g. 4200" />
                    <NumInput label="Payroll Tax Rate" value={formData.payrollTaxPct} onChange={v => setField("payrollTaxPct", v)} placeholder="e.g. 7.65" suffix="%" />
                    <NumInput label="Workers' Comp Rate" value={formData.workersCompPct} onChange={v => setField("workersCompPct", v)} placeholder="e.g. 3.2" suffix="%" />
                  </div>
                </SurveySection>

                {/* === Section 8: Benefits (existing) === */}
                <SurveySection title="Benefits Offered" icon={Heart}>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {BENEFITS_OPTIONS.map(benefit => (
                      <div key={benefit.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={benefit.id}
                          checked={formData.benefitsOffered.includes(benefit.id)}
                          onCheckedChange={() => handleBenefitToggle(benefit.id)}
                        />
                        <Label htmlFor={benefit.id} className="text-xs cursor-pointer">
                          {benefit.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </SurveySection>

                <Button type="submit" className="w-full" disabled={submitSurvey.isPending}>
                  {submitSurvey.isPending ? "Submitting..." : "Submit & Get Benchmark Report"}
                </Button>
                
                <p className="text-xs text-muted-foreground text-center">
                  All submissions are anonymous. Data is aggregated for regional benchmarks.
                </p>
              </form>
            )}
          </TabsContent>

          {/* My Report Tab - Tiered Access */}
          <TabsContent value="report" className="space-y-4">
            {!hasBasicReport && !submitted ? (
              <InPageUpgradeCTA
                requiredTier="growth"
                featureName="DSP Benchmark Reports"
                featureDescription="Submit compensation data to unlock your regional benchmark comparison report."
                variant="card"
              />
            ) : (
              <div className="space-y-4">
                {/* Region Selector */}
                <div className="flex gap-4">
                  <Select value={selectedRegion} onValueChange={(v) => { setSelectedRegion(v); setSelectedCounty("all"); }}>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue placeholder="Select region" />
                    </SelectTrigger>
                    <SelectContent>
                      {OHIO_REGIONS.map(r => (
                        <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {selectedRegion && (
                    <Select value={selectedCounty} onValueChange={setSelectedCounty}>
                      <SelectTrigger className="w-[200px]">
                        <SelectValue placeholder="All counties" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All {OHIO_REGIONS.find(r => r.value === selectedRegion)?.label}</SelectItem>
                        {OHIO_REGIONS.find(r => r.value === selectedRegion)?.counties.map(c => (
                          <SelectItem key={c} value={c}>{c} County</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                {loadingBenchmarks ? (
                  <div className="text-center py-8 text-muted-foreground">Loading benchmarks...</div>
                ) : benchmarks ? (
                  <div className="space-y-4">
                    {/* Wage Comparison Card */}
                    <div className="border rounded-lg p-4 bg-gradient-to-r from-green-500/10 to-emerald-500/10">
                      <h4 className="font-medium mb-3 flex items-center gap-2">
                        <DollarSign className="h-5 w-5 text-green-600" />
                        Hourly Wage Benchmarks - {(selectedCounty && selectedCounty !== "all") ? selectedCounty : OHIO_REGIONS.find(r => r.value === selectedRegion)?.label}
                      </h4>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <div className="text-center">
                          <p className="text-2xl font-bold">${benchmarks.min_hourly_wage.toFixed(2)}</p>
                          <p className="text-xs text-muted-foreground">Minimum</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-green-600">${benchmarks.avg_hourly_wage.toFixed(2)}</p>
                          <p className="text-xs text-muted-foreground">Average</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold">${benchmarks.median_hourly_wage.toFixed(2)}</p>
                          <p className="text-xs text-muted-foreground">Median</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold">${benchmarks.max_hourly_wage.toFixed(2)}</p>
                          <p className="text-xs text-muted-foreground">Maximum</p>
                        </div>
                      </div>
                      
                      {submitted && (
                        <div className="mt-4 pt-4 border-t">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">Your Average: ${formData.hourlyWageAvg.toFixed(2)}</span>
                            <span className={`flex items-center gap-1 ${getComparisonColor(formData.hourlyWageAvg, benchmarks.avg_hourly_wage)}`}>
                              {getComparisonIcon(formData.hourlyWageAvg, benchmarks.avg_hourly_wage)}
                              {formData.hourlyWageAvg >= benchmarks.avg_hourly_wage ? "Above" : "Below"} average
                            </span>
                          </div>
                          <Progress 
                            value={Math.min((formData.hourlyWageAvg / benchmarks.max_hourly_wage) * 100, 100)} 
                            className="mt-2 h-2"
                          />
                        </div>
                      )}
                    </div>

                    {/* Benefits & Turnover - Professional+ */}
                    {hasFullAnalytics ? (
                      <div className="grid grid-cols-2 gap-4">
                        <div className="border rounded-lg p-4 bg-card">
                          <h4 className="font-medium mb-3 text-sm">Benefits Adoption</h4>
                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-xs">Health Insurance</span>
                              <span className="font-medium">{benchmarks.health_insurance_pct || 0}%</span>
                            </div>
                            <Progress value={benchmarks.health_insurance_pct || 0} className="h-1.5" />
                            <div className="flex justify-between items-center">
                              <span className="text-xs">Paid Time Off</span>
                              <span className="font-medium">{benchmarks.pto_pct || 0}%</span>
                            </div>
                            <Progress value={benchmarks.pto_pct || 0} className="h-1.5" />
                            <div className="flex justify-between items-center">
                              <span className="text-xs">Retirement Plan</span>
                              <span className="font-medium">{benchmarks.retirement_pct || 0}%</span>
                            </div>
                            <Progress value={benchmarks.retirement_pct || 0} className="h-1.5" />
                          </div>
                        </div>
                        <div className="border rounded-lg p-4 bg-card">
                          <h4 className="font-medium mb-3 text-sm">Turnover Insights</h4>
                          <div className="text-center">
                            <p className="text-3xl font-bold text-amber-600">
                              {benchmarks.avg_turnover_rate || "N/A"}%
                            </p>
                            <p className="text-xs text-muted-foreground">Regional Avg Turnover</p>
                          </div>
                          {submitted && formData.turnoverRate && (
                            <div className="mt-3 pt-3 border-t text-center">
                              <p className="text-sm">
                                Your turnover: <span className={getComparisonColor(benchmarks.avg_turnover_rate || 0, formData.turnoverRate, false)}>
                                  {formData.turnoverRate}%
                                </span>
                              </p>
                            </div>
                          )}
                          <p className="text-xs text-muted-foreground mt-2">
                            Sample size: {benchmarks.sample_size} agencies
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="border rounded-lg p-4 bg-muted/50 relative overflow-hidden">
                        <div className="absolute inset-0 backdrop-blur-sm bg-background/50 flex items-center justify-center z-10">
                          <div className="text-center">
                            <Lock className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                            <p className="font-medium">Professional tier required</p>
                            <p className="text-xs text-muted-foreground">Unlock benefits & turnover analytics</p>
                          </div>
                        </div>
                        <div className="opacity-30">
                          <h4 className="font-medium mb-3 text-sm">Benefits & Turnover Data</h4>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="h-24 bg-muted rounded" />
                            <div className="h-24 bg-muted rounded" />
                          </div>
                        </div>
                      </div>
                    )}

                    {hasFullAnalytics && (
                      <Button variant="outline" className="w-full">
                        <Download className="h-4 w-4 mr-2" />
                        Export Board Report (PDF)
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <MapPin className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Select a region to view benchmarks</p>
                  </div>
                )}
              </div>
            )}
          </TabsContent>

          {/* Regional Comparison Tab - Professional+ */}
          <TabsContent value="compare" className="space-y-4">
            {!hasFullAnalytics ? (
              <InPageUpgradeCTA
                requiredTier="professional"
                featureName="Full Regional Analytics"
                featureDescription="Compare wages and benefits across all Ohio regions. Export board-ready reports with trend analysis."
                variant="card"
              />
            ) : (
              <div className="space-y-4">
                <h4 className="font-medium flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-blue-600" />
                  Ohio Regional Wage Comparison
                </h4>
                
                {allBenchmarks && allBenchmarks.length > 0 ? (
                  <div className="space-y-3">
                    {allBenchmarks.map((benchmark) => (
                      <div key={benchmark.region} className="border rounded-lg p-4 bg-card">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium capitalize">
                            {OHIO_REGIONS.find(r => r.value === benchmark.region)?.label || benchmark.region}
                          </span>
                          <Badge variant="outline">{benchmark.sample_size} agencies</Badge>
                        </div>
                        <div className="grid grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-xs text-muted-foreground">Min</p>
                            <p className="font-medium">${benchmark.min_hourly_wage.toFixed(2)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Avg</p>
                            <p className="font-medium text-green-600">${benchmark.avg_hourly_wage.toFixed(2)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Median</p>
                            <p className="font-medium">${benchmark.median_hourly_wage.toFixed(2)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Max</p>
                            <p className="font-medium">${benchmark.max_hourly_wage.toFixed(2)}</p>
                          </div>
                        </div>
                        <Progress 
                          value={(benchmark.avg_hourly_wage / 25) * 100} 
                          className="mt-2 h-1.5"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Regional benchmarks will appear as more agencies submit data</p>
                  </div>
                )}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
