import { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Scale, DollarSign, Plus, Trash2, TrendingUp, TrendingDown,
  CheckCircle2, Volume2, VolumeX, Shield, Heart, GraduationCap, Clock, Lightbulb, HelpCircle,
  ChevronDown, ChevronUp
} from "lucide-react";
import { PROVIDER_TYPE_CONFIG, type ServiceProviderTypeId } from "@/constants/providerTypes";
import { ProviderTypeSelector } from "./ProviderTypeSelector";
import { DEMO_SALARY_RESULTS } from "@/data/demoKnowledgeLossData";
import { getPositionTemplates } from "@/data/positionTemplateData";
import { useDemo } from "@/contexts/DemoContext";
import { stopSpeaking } from "@/lib/speechUtils";
import { toast } from "sonner";

interface CompetitorOffer {
  id: string;
  companyName: string;
  role: string;
  hourlyWage: number;
  signingBonus: number;
  healthInsurance: boolean;
  pto: number; // days
  retirement: boolean;
  tuitionReimbursement: boolean;
  flexScheduling: boolean;
  shiftDifferential: number;
}

interface YourOffer {
  role: string;
  hourlyWage: number;
  signingBonus: number;
  healthInsurance: boolean;
  pto: number;
  retirement: boolean;
  tuitionReimbursement: boolean;
  flexScheduling: boolean;
  shiftDifferential: number;
}

const BENEFIT_VALUES: Record<string, number> = {
  healthInsurance: 6000,   // annual value
  retirement: 2000,        // avg employer match value
  tuitionReimbursement: 3000,
  flexScheduling: 1500,    // estimated work-life value
};

const DEMO_DATA_BY_PROVIDER: Record<string, { competitors: CompetitorOffer[]; yourOffer: YourOffer }> = {
  "group-home": {
    competitors: [
      { id: "c1", companyName: "Sunrise Care Services", role: "Direct Support Professional", hourlyWage: 18.50, signingBonus: 500, healthInsurance: true, pto: 10, retirement: false, tuitionReimbursement: false, flexScheduling: true, shiftDifferential: 1.00 },
      { id: "c2", companyName: "Ohio Community Living", role: "Direct Support Professional", hourlyWage: 17.00, signingBonus: 1000, healthInsurance: true, pto: 12, retirement: true, tuitionReimbursement: true, flexScheduling: false, shiftDifferential: 0 },
      { id: "c3", companyName: "Buckeye Support Agency", role: "House Manager", hourlyWage: 24.00, signingBonus: 0, healthInsurance: true, pto: 15, retirement: true, tuitionReimbursement: false, flexScheduling: true, shiftDifferential: 0 },
    ],
    yourOffer: { role: "Direct Support Professional", hourlyWage: 16.50, signingBonus: 0, healthInsurance: false, pto: 7, retirement: false, tuitionReimbursement: false, flexScheduling: true, shiftDifferential: 0.50 },
  },
  "icf": {
    competitors: [
      { id: "c1", companyName: "Heritage ICF Group", role: "Qualified Intellectual Disabilities Professional", hourlyWage: 26.00, signingBonus: 1500, healthInsurance: true, pto: 15, retirement: true, tuitionReimbursement: true, flexScheduling: false, shiftDifferential: 1.50 },
      { id: "c2", companyName: "Midwest ICF Services", role: "Licensed Practical Nurse", hourlyWage: 28.50, signingBonus: 2000, healthInsurance: true, pto: 12, retirement: true, tuitionReimbursement: false, flexScheduling: true, shiftDifferential: 2.00 },
    ],
    yourOffer: { role: "Qualified Intellectual Disabilities Professional", hourlyWage: 24.00, signingBonus: 500, healthInsurance: true, pto: 10, retirement: false, tuitionReimbursement: false, flexScheduling: false, shiftDifferential: 1.00 },
  },
  "shared-living": {
    competitors: [
      { id: "c1", companyName: "Shared Horizons Ohio", role: "Shared Living Provider", hourlyWage: 15.00, signingBonus: 300, healthInsurance: false, pto: 5, retirement: false, tuitionReimbursement: false, flexScheduling: true, shiftDifferential: 0 },
      { id: "c2", companyName: "Family First DD", role: "Shared Living Coordinator", hourlyWage: 20.00, signingBonus: 0, healthInsurance: true, pto: 10, retirement: false, tuitionReimbursement: true, flexScheduling: true, shiftDifferential: 0 },
    ],
    yourOffer: { role: "Shared Living Provider", hourlyWage: 14.00, signingBonus: 0, healthInsurance: false, pto: 5, retirement: false, tuitionReimbursement: false, flexScheduling: true, shiftDifferential: 0 },
  },
  "home-health": {
    competitors: [
      { id: "c1", companyName: "Homecare Plus Ohio", role: "Home Health Aide", hourlyWage: 17.50, signingBonus: 750, healthInsurance: true, pto: 8, retirement: false, tuitionReimbursement: true, flexScheduling: true, shiftDifferential: 0.75 },
      { id: "c2", companyName: "CareFirst Home Health", role: "Registered Nurse", hourlyWage: 38.00, signingBonus: 3000, healthInsurance: true, pto: 15, retirement: true, tuitionReimbursement: true, flexScheduling: false, shiftDifferential: 3.00 },
    ],
    yourOffer: { role: "Home Health Aide", hourlyWage: 15.50, signingBonus: 0, healthInsurance: false, pto: 7, retirement: false, tuitionReimbursement: false, flexScheduling: true, shiftDifferential: 0 },
  },
  "independent": {
    competitors: [
      { id: "c1", companyName: "Independence Services OH", role: "Independent Living Specialist", hourlyWage: 19.00, signingBonus: 0, healthInsurance: true, pto: 10, retirement: false, tuitionReimbursement: false, flexScheduling: true, shiftDifferential: 0 },
      { id: "c2", companyName: "My Own Choice LLC", role: "Community Integration Specialist", hourlyWage: 17.50, signingBonus: 500, healthInsurance: false, pto: 8, retirement: false, tuitionReimbursement: true, flexScheduling: true, shiftDifferential: 0 },
    ],
    yourOffer: { role: "Independent Living Specialist", hourlyWage: 16.50, signingBonus: 0, healthInsurance: false, pto: 7, retirement: false, tuitionReimbursement: false, flexScheduling: true, shiftDifferential: 0 },
  },
  "agency-nonmed": {
    competitors: [
      { id: "c1", companyName: "CareLink Non-Medical", role: "Personal Care Aide", hourlyWage: 15.50, signingBonus: 250, healthInsurance: false, pto: 5, retirement: false, tuitionReimbursement: false, flexScheduling: true, shiftDifferential: 0.50 },
      { id: "c2", companyName: "Companion Care OH", role: "Companion Aide", hourlyWage: 14.50, signingBonus: 0, healthInsurance: false, pto: 5, retirement: false, tuitionReimbursement: false, flexScheduling: true, shiftDifferential: 0 },
    ],
    yourOffer: { role: "Personal Care Aide", hourlyWage: 13.50, signingBonus: 0, healthInsurance: false, pto: 5, retirement: false, tuitionReimbursement: false, flexScheduling: true, shiftDifferential: 0 },
  },
  "youth-housing": {
    competitors: [
      { id: "c1", companyName: "Youth Bridges Ohio", role: "Youth Residential Specialist", hourlyWage: 19.00, signingBonus: 500, healthInsurance: true, pto: 10, retirement: false, tuitionReimbursement: true, flexScheduling: false, shiftDifferential: 1.50 },
      { id: "c2", companyName: "Pathways Youth Services", role: "Transition Coordinator", hourlyWage: 22.00, signingBonus: 0, healthInsurance: true, pto: 12, retirement: true, tuitionReimbursement: false, flexScheduling: true, shiftDifferential: 0 },
    ],
    yourOffer: { role: "Youth Residential Specialist", hourlyWage: 17.00, signingBonus: 0, healthInsurance: false, pto: 7, retirement: false, tuitionReimbursement: false, flexScheduling: true, shiftDifferential: 1.00 },
  },
  "money-manager": {
    competitors: [
      { id: "c1", companyName: "Fiduciary First OH", role: "Financial Case Manager", hourlyWage: 21.00, signingBonus: 0, healthInsurance: true, pto: 12, retirement: true, tuitionReimbursement: false, flexScheduling: false, shiftDifferential: 0 },
    ],
    yourOffer: { role: "Financial Case Manager", hourlyWage: 19.00, signingBonus: 0, healthInsurance: false, pto: 10, retirement: false, tuitionReimbursement: false, flexScheduling: true, shiftDifferential: 0 },
  },
  "medical-transport": {
    competitors: [
      { id: "c1", companyName: "NEMT Solutions Ohio", role: "NEMT Driver", hourlyWage: 16.00, signingBonus: 300, healthInsurance: false, pto: 5, retirement: false, tuitionReimbursement: false, flexScheduling: true, shiftDifferential: 0.50 },
      { id: "c2", companyName: "MedRide Transport", role: "Dispatch Coordinator", hourlyWage: 18.50, signingBonus: 0, healthInsurance: true, pto: 10, retirement: false, tuitionReimbursement: false, flexScheduling: false, shiftDifferential: 0 },
    ],
    yourOffer: { role: "NEMT Driver", hourlyWage: 14.50, signingBonus: 0, healthInsurance: false, pto: 5, retirement: false, tuitionReimbursement: false, flexScheduling: true, shiftDifferential: 0 },
  },
  "adult-day": {
    competitors: [
      { id: "c1", companyName: "DayStar Adult Services", role: "Activity Director", hourlyWage: 20.00, signingBonus: 500, healthInsurance: true, pto: 10, retirement: false, tuitionReimbursement: true, flexScheduling: false, shiftDifferential: 0 },
      { id: "c2", companyName: "Community Day Center OH", role: "Program Aide", hourlyWage: 15.00, signingBonus: 0, healthInsurance: false, pto: 7, retirement: false, tuitionReimbursement: false, flexScheduling: true, shiftDifferential: 0 },
    ],
    yourOffer: { role: "Program Aide", hourlyWage: 14.00, signingBonus: 0, healthInsurance: false, pto: 5, retirement: false, tuitionReimbursement: false, flexScheduling: true, shiftDifferential: 0 },
  },
};

function getDemoDataForProvider(providerId: ServiceProviderTypeId) {
  return DEMO_DATA_BY_PROVIDER[providerId] || DEMO_DATA_BY_PROVIDER["group-home"];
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

function calculateTotalCompValue(wage: number, bonus: number, benefits: { healthInsurance: boolean; retirement: boolean; tuitionReimbursement: boolean; flexScheduling: boolean; }, pto: number, shiftDiff: number): number {
  const annual = wage * 2080;
  const ptoValue = (pto / 260) * wage * 2080;
  const shiftValue = shiftDiff * 520; // ~10hrs/week nights
  let benefitsValue = 0;
  if (benefits.healthInsurance) benefitsValue += BENEFIT_VALUES.healthInsurance;
  if (benefits.retirement) benefitsValue += BENEFIT_VALUES.retirement;
  if (benefits.tuitionReimbursement) benefitsValue += BENEFIT_VALUES.tuitionReimbursement;
  if (benefits.flexScheduling) benefitsValue += BENEFIT_VALUES.flexScheduling;
  return annual + bonus + ptoValue + shiftValue + benefitsValue;
}

export function CompetitorOfferComparison() {
  const { isDemoMode } = useDemo();
  const [selectedProvider, setSelectedProvider] = useState<ServiceProviderTypeId | null>(isDemoMode ? "group-home" : null);
  const [expandedYourOffer, setExpandedYourOffer] = useState(true);
  const [expandedCompetitors, setExpandedCompetitors] = useState<Set<string>>(new Set());
  const initDemo = isDemoMode ? getDemoDataForProvider("group-home") : null;
  const [competitors, setCompetitors] = useState<CompetitorOffer[]>(initDemo?.competitors || []);
  const [yourOffer, setYourOffer] = useState<YourOffer>(initDemo?.yourOffer || {
    role: "", hourlyWage: 0, signingBonus: 0, healthInsurance: false, pto: 7, retirement: false, tuitionReimbursement: false, flexScheduling: false, shiftDifferential: 0,
  });

  useEffect(() => {
    if (isDemoMode) {
      const data = getDemoDataForProvider("group-home");
      setCompetitors(data.competitors);
      setYourOffer(data.yourOffer);
      setSelectedProvider("group-home");
    }
  }, [isDemoMode]);

  // When provider changes in demo mode, load provider-specific demo data
  useEffect(() => {
    if (isDemoMode && selectedProvider) {
      const data = getDemoDataForProvider(selectedProvider);
      setCompetitors(data.competitors);
      setYourOffer(data.yourOffer);
    }
  }, [isDemoMode, selectedProvider]);

  const roles = useMemo(() => {
    if (!selectedProvider) return [];
    const templates = getPositionTemplates(selectedProvider);
    return templates.map(t => t.title);
  }, [selectedProvider]);

  const addCompetitor = () => {
    setCompetitors(prev => [...prev, {
      id: `c-${Date.now()}`, companyName: "", role: yourOffer.role || "", hourlyWage: 0, signingBonus: 0, healthInsurance: false, pto: 7, retirement: false, tuitionReimbursement: false, flexScheduling: false, shiftDifferential: 0,
    }]);
  };

  const removeCompetitor = (id: string) => {
    setCompetitors(prev => prev.filter(c => c.id !== id));
  };

  const updateCompetitor = (id: string, field: string, value: any) => {
    setCompetitors(prev => prev.map(c => c.id === id ? { ...c, [field]: value } : c));
  };

  const yourTotalComp = calculateTotalCompValue(yourOffer.hourlyWage, yourOffer.signingBonus, yourOffer, yourOffer.pto, yourOffer.shiftDifferential);

  const comparisonData = competitors.map(c => {
    const totalComp = calculateTotalCompValue(c.hourlyWage, c.signingBonus, c, c.pto, c.shiftDifferential);
    const diff = yourTotalComp - totalComp;
    return { ...c, totalComp, diff, isWinning: diff >= 0 };
  });

  const avgCompetitorComp = comparisonData.length > 0
    ? comparisonData.reduce((s, c) => s + c.totalComp, 0) / comparisonData.length : 0;
  const winCount = comparisonData.filter(c => c.isWinning).length;

  const providerLabel = selectedProvider ? PROVIDER_TYPE_CONFIG[selectedProvider]?.shortLabel || selectedProvider : "your agency";

  // Build per-competitor breakdown for TTS
  const losingOffers = comparisonData.filter(c => !c.isWinning);
  const losingDetails = losingOffers.map(c => {
    const gap = Math.abs(c.diff);
    const missing: string[] = [];
    if (!yourOffer.healthInsurance && c.healthInsurance) missing.push("health insurance");
    if (!yourOffer.retirement && c.retirement) missing.push("a 401k match");
    if (!yourOffer.tuitionReimbursement && c.tuitionReimbursement) missing.push("tuition reimbursement");
    if (c.signingBonus > yourOffer.signingBonus) missing.push(`a higher signing bonus of $${c.signingBonus.toLocaleString()}`);
    return `${c.companyName || "A competitor"} beats you by $${gap.toLocaleString()} per year${missing.length > 0 ? `. They offer ${missing.join(", ")}` : ""}`;
  }).join(". ");

  const competitiveRecommendations = losingOffers.length > 0
    ? ` Here are recommendations to become more competitive: ${!yourOffer.healthInsurance ? "Adding health insurance adds roughly $6,000 in perceived annual value. " : ""}${!yourOffer.retirement ? "Offering a 401k match adds about $2,000 in value. " : ""}${yourOffer.signingBonus === 0 ? "A signing bonus of $500 to $1,000 can attract candidates faster. " : ""}Consider shift differentials of $1 to $2 per hour for nights and weekends, and flexible scheduling options.`
    : "";

  const ttsScript = `You selected ${providerLabel}. The Competitor Offer Comparison tool is benchmarking your compensation package against ${competitors.length} competitor ${competitors.length === 1 ? "offer" : "offers"}. Your total compensation value is $${yourTotalComp.toLocaleString()} per year including base pay, benefits, and perks. You're winning against ${winCount} of ${competitors.length} competitors. ${losingDetails}${competitiveRecommendations}`;


  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="py-3 px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Scale className="h-5 w-5 text-indigo-600" />
              <CardTitle className="text-base">Competitor Offer Comparison</CardTitle>
              {isDemoMode && <Badge variant="outline" className="text-[10px] bg-orange-100 text-orange-700 border-orange-300">Demo</Badge>}
            </div>
            <TTSButton text={ttsScript} label="Listen" />
          </div>
        </CardHeader>
        <CardContent className="pt-0 pb-3 px-4">
          <p className="text-sm text-muted-foreground mb-2">
            Compare your total compensation package against competitor offers — including wages, benefits, PTO, and perks.
          </p>
          <div className="bg-muted/40 border rounded-lg p-2.5 mb-3">
            <div className="flex items-start gap-1.5">
              <HelpCircle className="h-3.5 w-3.5 text-primary mt-0.5 shrink-0" />
              <div className="text-[11px] text-muted-foreground space-y-1">
                <p className="font-medium text-foreground">How it works</p>
                <ol className="list-decimal list-inside space-y-0.5">
                  <li>Select your provider type to load demo competitor data</li>
                  <li>Edit "Your Offer" with your actual wages and benefits</li>
                  <li>Add or edit competitor offers you've seen in the market</li>
                  <li>Review the summary to see where you stand and get recommendations</li>
                </ol>
              </div>
            </div>
          </div>
          <ProviderTypeSelector
            selectedProvider={selectedProvider}
            onSelect={(id) => setSelectedProvider(id)}
          />
        </CardContent>
      </Card>

      {selectedProvider && (
        <>
          <Card className="border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/10">
            <div
              className="flex items-center justify-between py-2.5 px-4 cursor-pointer select-none"
              onClick={() => setExpandedYourOffer(!expandedYourOffer)}
            >
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-emerald-600" />
                <span className="text-sm font-medium">Your Offer</span>
                <span className="ml-auto text-emerald-700 dark:text-emerald-400 font-bold text-sm">${yourTotalComp.toLocaleString()}/yr</span>
              </div>
              {expandedYourOffer ? <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0 ml-2" /> : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0 ml-2" />}
            </div>
            {expandedYourOffer && (
              <CardContent className="pt-0 pb-3 px-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-2">
                  <div className="space-y-1">
                    <label className="text-[10px] font-medium">Role</label>
                    <Select value={yourOffer.role} onValueChange={(v) => setYourOffer(p => ({ ...p, role: v }))}>
                      <SelectTrigger className="h-7 text-xs"><SelectValue placeholder="Select role" /></SelectTrigger>
                      <SelectContent>{roles.map(r => <SelectItem key={r} value={r} className="text-xs">{r}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-medium">$/hr</label>
                    <Input type="number" step="0.25" value={yourOffer.hourlyWage || ""} onChange={(e) => setYourOffer(p => ({ ...p, hourlyWage: parseFloat(e.target.value) || 0 }))} className="h-7 text-xs" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-medium">Sign-on Bonus</label>
                    <Input type="number" value={yourOffer.signingBonus || ""} onChange={(e) => setYourOffer(p => ({ ...p, signingBonus: parseFloat(e.target.value) || 0 }))} className="h-7 text-xs" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-medium">PTO Days</label>
                    <Input type="number" value={yourOffer.pto || ""} onChange={(e) => setYourOffer(p => ({ ...p, pto: parseInt(e.target.value) || 0 }))} className="h-7 text-xs" />
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 text-xs">
                  <label className="flex items-center gap-1.5"><Checkbox checked={yourOffer.healthInsurance} onCheckedChange={(c) => setYourOffer(p => ({ ...p, healthInsurance: !!c }))} /><Heart className="h-3 w-3" />Health Ins.</label>
                  <label className="flex items-center gap-1.5"><Checkbox checked={yourOffer.retirement} onCheckedChange={(c) => setYourOffer(p => ({ ...p, retirement: !!c }))} /><DollarSign className="h-3 w-3" />401k</label>
                  <label className="flex items-center gap-1.5"><Checkbox checked={yourOffer.tuitionReimbursement} onCheckedChange={(c) => setYourOffer(p => ({ ...p, tuitionReimbursement: !!c }))} /><GraduationCap className="h-3 w-3" />Tuition</label>
                  <label className="flex items-center gap-1.5"><Checkbox checked={yourOffer.flexScheduling} onCheckedChange={(c) => setYourOffer(p => ({ ...p, flexScheduling: !!c }))} /><Clock className="h-3 w-3" />Flex Sched.</label>
                </div>
              </CardContent>
            )}
          </Card>

          {/* Competitor Offers - Accordion */}
          {comparisonData.map((c) => {
            const isExpanded = expandedCompetitors.has(c.id);
            const toggleExpanded = () => {
              setExpandedCompetitors(prev => {
                const next = new Set(prev);
                if (next.has(c.id)) next.delete(c.id);
                else next.add(c.id);
                return next;
              });
            };
            return (
              <Card key={c.id} className={c.isWinning ? "border-emerald-200/50 dark:border-emerald-800/50" : "border-red-200/50 dark:border-red-800/50"}>
                {/* Collapsed header */}
                <div
                  className="flex items-center justify-between py-2.5 px-4 cursor-pointer select-none"
                  onClick={toggleExpanded}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {c.isWinning ? <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> : <TrendingDown className="h-4 w-4 text-red-600 shrink-0" />}
                    <span className="text-sm font-medium truncate">{c.companyName || "Competitor"}</span>
                    <Badge variant="outline" className={`text-[10px] shrink-0 ${c.isWinning ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                      {c.diff > 0 ? "+" : ""}{c.diff < 0 ? "-" : ""}${Math.abs(c.diff).toLocaleString()}/yr
                    </Badge>
                    <span className="text-[10px] font-bold text-muted-foreground shrink-0 hidden sm:inline">${c.totalComp.toLocaleString()}/yr</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 ml-2">
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground" onClick={(e) => { e.stopPropagation(); removeCompetitor(c.id); }}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                    {isExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                  </div>
                </div>

                {/* Expanded content */}
                {isExpanded && (
                  <CardContent className="pt-0 pb-3 px-4">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-2">
                      <div className="space-y-1">
                        <label className="text-[10px] font-medium">Name</label>
                        <Input
                          value={c.companyName}
                          onChange={(e) => updateCompetitor(c.id, "companyName", e.target.value)}
                          placeholder="Competitor name"
                          className="h-7 text-xs border-dashed"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-medium">$/hr</label>
                        <Input type="number" step="0.25" value={c.hourlyWage || ""} onChange={(e) => updateCompetitor(c.id, "hourlyWage", parseFloat(e.target.value) || 0)} className="h-7 text-xs" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-medium">Sign-on</label>
                        <Input type="number" value={c.signingBonus || ""} onChange={(e) => updateCompetitor(c.id, "signingBonus", parseFloat(e.target.value) || 0)} className="h-7 text-xs" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-medium">PTO Days</label>
                        <Input type="number" value={c.pto || ""} onChange={(e) => updateCompetitor(c.id, "pto", parseInt(e.target.value) || 0)} className="h-7 text-xs" />
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-3 text-xs">
                      <label className="flex items-center gap-1.5"><Checkbox checked={c.healthInsurance} onCheckedChange={(v) => updateCompetitor(c.id, "healthInsurance", !!v)} />Health</label>
                      <label className="flex items-center gap-1.5"><Checkbox checked={c.retirement} onCheckedChange={(v) => updateCompetitor(c.id, "retirement", !!v)} />401k</label>
                      <label className="flex items-center gap-1.5"><Checkbox checked={c.tuitionReimbursement} onCheckedChange={(v) => updateCompetitor(c.id, "tuitionReimbursement", !!v)} />Tuition</label>
                      <label className="flex items-center gap-1.5"><Checkbox checked={c.flexScheduling} onCheckedChange={(v) => updateCompetitor(c.id, "flexScheduling", !!v)} />Flex</label>
                    </div>
                  </CardContent>
                )}
              </Card>
            );
          })}

          <Button variant="outline" onClick={addCompetitor} className="w-full gap-1.5">
            <Plus className="h-4 w-4" /> Add Competitor Offer
          </Button>

          {/* Summary */}
          {comparisonData.length > 0 && (
            <Card className="bg-gradient-to-r from-indigo-500/10 to-violet-500/10 border-indigo-200 dark:border-indigo-800">
              <CardContent className="py-4 px-4">
                <div className="flex items-center gap-2 mb-3">
                  <Scale className="h-5 w-5 text-indigo-600" />
                  <span className="font-semibold">Competitive Position Summary</span>
                </div>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div>
                    <p className="text-2xl font-bold text-emerald-600">{winCount}/{comparisonData.length}</p>
                    <p className="text-xs text-muted-foreground">Offers You Beat</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold">${yourTotalComp.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">Your Total Comp</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-muted-foreground">${avgCompetitorComp.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">Avg Competitor</p>
                  </div>
                </div>
                {yourTotalComp < avgCompetitorComp && (
                  <div className="mt-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg p-2.5">
                    <div className="flex items-start gap-1.5">
                      <Lightbulb className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
                      <div className="space-y-1.5">
                        <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                          How to close the ${(avgCompetitorComp - yourTotalComp).toLocaleString()}/yr gap
                        </p>
                        <ul className="text-[10px] text-amber-700 dark:text-amber-400 space-y-0.5 list-disc list-inside">
                          {!yourOffer.healthInsurance && <li>Add <strong>health insurance</strong> (+~$6,000 annual perceived value)</li>}
                          {!yourOffer.retirement && <li>Offer a <strong>401k match</strong> (+~$2,000 annual value)</li>}
                          {yourOffer.signingBonus === 0 && <li>Introduce a <strong>$500–$1,000 signing bonus</strong> to attract candidates faster</li>}
                          {!yourOffer.tuitionReimbursement && <li>Add <strong>tuition reimbursement</strong> (+~$3,000 annual value)</li>}
                          <li>Consider <strong>shift differentials</strong> ($1–$2/hr for nights/weekends)</li>
                          {yourOffer.pto < 10 && <li>Increase PTO to <strong>10+ days</strong> to match market norms</li>}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
