import { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Scale, DollarSign, Plus, Trash2, TrendingUp, TrendingDown,
  CheckCircle2, Volume2, VolumeX, Shield, Heart, GraduationCap, Clock
} from "lucide-react";
import { PROVIDER_TYPE_CONFIG, type ServiceProviderTypeId } from "@/constants/providerTypes";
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

const DEMO_COMPETITORS: CompetitorOffer[] = [
  { id: "c1", companyName: "Sunrise Care Services", role: "Direct Support Professional", hourlyWage: 18.50, signingBonus: 500, healthInsurance: true, pto: 10, retirement: false, tuitionReimbursement: false, flexScheduling: true, shiftDifferential: 1.00 },
  { id: "c2", companyName: "Ohio Community Living", role: "Direct Support Professional", hourlyWage: 17.00, signingBonus: 1000, healthInsurance: true, pto: 12, retirement: true, tuitionReimbursement: true, flexScheduling: false, shiftDifferential: 0 },
  { id: "c3", companyName: "Buckeye Support Agency", role: "House Manager", hourlyWage: 24.00, signingBonus: 0, healthInsurance: true, pto: 15, retirement: true, tuitionReimbursement: false, flexScheduling: true, shiftDifferential: 0 },
];

const DEMO_YOUR_OFFER: YourOffer = {
  role: "Direct Support Professional",
  hourlyWage: 16.50,
  signingBonus: 0,
  healthInsurance: false,
  pto: 7,
  retirement: false,
  tuitionReimbursement: false,
  flexScheduling: true,
  shiftDifferential: 0.50,
};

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
  const [competitors, setCompetitors] = useState<CompetitorOffer[]>(isDemoMode ? DEMO_COMPETITORS : []);
  const [yourOffer, setYourOffer] = useState<YourOffer>(isDemoMode ? DEMO_YOUR_OFFER : {
    role: "", hourlyWage: 0, signingBonus: 0, healthInsurance: false, pto: 7, retirement: false, tuitionReimbursement: false, flexScheduling: false, shiftDifferential: 0,
  });

  useEffect(() => {
    if (isDemoMode) {
      setCompetitors(DEMO_COMPETITORS);
      setYourOffer(DEMO_YOUR_OFFER);
      setSelectedProvider("group-home");
    }
  }, [isDemoMode]);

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

  const ttsScript = `The Competitor Offer Comparison tool lets you benchmark your compensation package against ${competitors.length} competitor offers. Your total compensation value is $${yourTotalComp.toLocaleString()} per year including base pay, benefits, and perks. You're winning against ${winCount} of ${competitors.length} competitors. The average competitor compensation is $${avgCompetitorComp.toLocaleString()}.`;

  const SERVICE_PROVIDER_IDS: ServiceProviderTypeId[] = [
    "icf", "group-home", "shared-living", "independent", "agency-nonmed",
    "home-health", "youth-housing", "money-manager", "medical-transport", "adult-day",
  ];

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
          <p className="text-sm text-muted-foreground mb-3">
            Compare your total compensation package against competitor offers — including wages, benefits, PTO, and perks.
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

      {selectedProvider && (
        <>
          {/* Your Offer */}
          <Card className="border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/10">
            <CardHeader className="py-2.5 px-4">
              <CardTitle className="text-sm flex items-center gap-2">
                <Shield className="h-4 w-4 text-emerald-600" /> Your Offer
                <span className="ml-auto text-emerald-700 dark:text-emerald-400 font-bold">${yourTotalComp.toLocaleString()}/yr total</span>
              </CardTitle>
            </CardHeader>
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
          </Card>

          {/* Competitor Offers */}
          {comparisonData.map((c) => (
            <Card key={c.id} className={c.isWinning ? "border-emerald-200/50 dark:border-emerald-800/50" : "border-red-200/50 dark:border-red-800/50"}>
              <CardContent className="py-3 px-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {c.isWinning ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <TrendingDown className="h-4 w-4 text-red-600" />}
                    <Input
                      value={c.companyName}
                      onChange={(e) => updateCompetitor(c.id, "companyName", e.target.value)}
                      placeholder="Competitor name"
                      className="h-7 text-xs w-40 border-dashed"
                    />
                    <Badge variant="outline" className={`text-[10px] ${c.isWinning ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                      {c.diff > 0 ? "+" : ""}{c.diff < 0 ? "-" : ""}${Math.abs(c.diff).toLocaleString()}/yr
                    </Badge>
                  </div>
                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground" onClick={() => removeCompetitor(c.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-2">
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
                  <div className="text-right">
                    <label className="text-[10px] font-medium block">Total Value</label>
                    <span className="text-xs font-bold">${c.totalComp.toLocaleString()}/yr</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 text-xs">
                  <label className="flex items-center gap-1.5"><Checkbox checked={c.healthInsurance} onCheckedChange={(v) => updateCompetitor(c.id, "healthInsurance", !!v)} />Health</label>
                  <label className="flex items-center gap-1.5"><Checkbox checked={c.retirement} onCheckedChange={(v) => updateCompetitor(c.id, "retirement", !!v)} />401k</label>
                  <label className="flex items-center gap-1.5"><Checkbox checked={c.tuitionReimbursement} onCheckedChange={(v) => updateCompetitor(c.id, "tuitionReimbursement", !!v)} />Tuition</label>
                  <label className="flex items-center gap-1.5"><Checkbox checked={c.flexScheduling} onCheckedChange={(v) => updateCompetitor(c.id, "flexScheduling", !!v)} />Flex</label>
                </div>
              </CardContent>
            </Card>
          ))}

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
                  <div className="mt-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg p-2.5">
                    <div className="flex items-start gap-2">
                      <TrendingDown className="h-4 w-4 text-red-600 mt-0.5 shrink-0" />
                      <p className="text-xs text-red-700 dark:text-red-400">
                        Your offer is <strong>${(avgCompetitorComp - yourTotalComp).toLocaleString()}</strong> below average competitor compensation.
                        Consider adding benefits like health insurance (+$6,000 value) or a signing bonus to close the gap.
                      </p>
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
