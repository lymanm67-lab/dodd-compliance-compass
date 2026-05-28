import { useMemo, useState } from "react";
import { Sparkles, MapPin, ShieldCheck, Clock, TrendingUp, AlertTriangle, CheckCircle2, Loader2, UserCheck, Star, Info, ChevronDown } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { toast } from "sonner";
import { motion } from "framer-motion";

import { PageHeader } from "@/components/PageHeader";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

import { DEMO_CAREGIVERS } from "@/data/demoCaregivers";
import { scoreCaregivers, type Certification, type ServiceLine, type OpenShift, type MatchResult } from "@/lib/caregiverMatching";
import { geocodeAddress } from "@/lib/geo";
import { useLiveCaregivers } from "@/hooks/useLiveCaregivers";
import { Switch } from "@/components/ui/switch";
import { Link } from "react-router-dom";
import { LiveDemoToggle, useLiveMode } from "@/components/LiveDemoToggle";



const ALL_CERTS: Certification[] = ["CPR", "First Aid", "MUI", "DSP", "Med Admin", "Driver's License", "BLS"];
const SERVICE_LINES: ServiceLine[] = ["HPC", "On-Site/On-Call", "Vocational Habilitation", "Adult Day Support", "NMT", "Home Health"];

function todayISOAt(hour: number, minute = 0): string {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export default function CaregiverMatcherPage() {
  const { liveMode } = useLiveMode("livedemo:caregiver-matcher");


  const [mode, setMode] = useState<"demo" | "live">("demo");
  const { caregivers: liveCaregivers, loading: liveLoading, error: liveError } = useLiveCaregivers(mode === "live");

  const [clientName, setClientName] = useState("Jamie R.");
  const [address, setAddress] = useState("Columbus, OH");
  const [startISO, setStartISO] = useState(todayISOAt(9));
  const [endISO, setEndISO] = useState(todayISOAt(13));
  const [serviceLine, setServiceLine] = useState<ServiceLine>("HPC");
  const [requiredCerts, setRequiredCerts] = useState<Certification[]>(["CPR", "First Aid", "DSP"]);
  const [preferredGender, setPreferredGender] = useState<"female" | "male" | "nonbinary" | "no-preference">("no-preference");
  const [preferredLanguage, setPreferredLanguage] = useState("");
  const [maxMiles, setMaxMiles] = useState(25);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [geocoding, setGeocoding] = useState(false);

  const toggleCert = (c: Certification) => {
    setRequiredCerts(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c]);
  };

  const handleGeocode = async () => {
    if (!address.trim()) return;
    setGeocoding(true);
    const result = await geocodeAddress(address);
    setGeocoding(false);
    if (result) {
      setCoords(result);
      toast.success("Address geocoded", { description: `${result.lat.toFixed(3)}, ${result.lng.toFixed(3)}` });
    } else {
      toast.error("Couldn't geocode address — proximity will be neutral");
      setCoords(null);
    }
  };

  const shift: OpenShift = useMemo(() => ({
    clientName,
    address,
    lat: coords?.lat,
    lng: coords?.lng,
    startISO,
    endISO,
    requiredCerts,
    serviceLine,
    preferredGender,
    preferredLanguage: preferredLanguage || undefined,
    maxMiles,
  }), [clientName, address, coords, startISO, endISO, requiredCerts, serviceLine, preferredGender, preferredLanguage, maxMiles]);

  const sourceCaregivers = mode === "live" ? liveCaregivers : DEMO_CAREGIVERS;
  const results = useMemo(() => scoreCaregivers(shift, sourceCaregivers), [shift, sourceCaregivers]);
  const qualified = results.filter(r => !r.disqualified);
  const disqualified = results.filter(r => r.disqualified);

  const handleAssign = (m: MatchResult) => {
    toast.success(`${m.caregiver.name} assigned`, {
      description: `Match score ${m.score}/100 · ${shift.clientName} · ${new Date(shift.startISO).toLocaleString()}`,
    });
  };

  return (
    <div className="container mx-auto py-6 px-4 space-y-6">
      <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
        {!liveMode ? <DemoDataBadge /> : <div />}
        <LiveDemoToggle storageKey="livedemo:caregiver-matcher" />
      </div>
      <PageHeader
        title="AI Caregiver Matcher"
        subtitle="Score open shifts against your available caregivers in real time — proximity, certs, availability, performance, and overtime risk."
        icon={Sparkles}
        phase="operate"
        badge={<Badge variant="secondary" className="text-xs">{qualified.length} qualified · {disqualified.length} screened out</Badge>}
      />

      {/* Data source toggle */}
      <Card variant="feature" className="border-dashed">
        <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex items-center gap-3">
            <div className={`h-2 w-2 rounded-full ${mode === "live" ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`} />
            <div>
              <div className="text-sm font-semibold">
                {mode === "live" ? "Live data" : "Demo data"} — {sourceCaregivers.length} caregiver{sourceCaregivers.length === 1 ? "" : "s"}
              </div>
              <p className="text-xs text-muted-foreground">
                {mode === "live"
                  ? "Pulling from your active staff in real time."
                  : "Showing 12 sample caregivers. Flip to Live to score against your real staff."}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="mode" className="text-xs text-muted-foreground">Demo</Label>
            <Switch id="mode" checked={mode === "live"} onCheckedChange={(v) => setMode(v ? "live" : "demo")} />
            <Label htmlFor="mode" className="text-xs text-muted-foreground">Live</Label>
          </div>
        </CardContent>
        {mode === "live" && liveError && (
          <CardContent className="pt-0 text-xs text-destructive">Couldn't load live staff: {liveError}</CardContent>
        )}
        {mode === "live" && !liveLoading && liveCaregivers.length === 0 && !liveError && (
          <CardContent className="pt-0">
            <div className="rounded-md border bg-amber-50 dark:bg-amber-950/20 p-3 text-sm flex items-center justify-between gap-3 flex-wrap">
              <span className="text-amber-900 dark:text-amber-200">
                No active staff found. Add your team to start matching real shifts.
              </span>
              <Button asChild size="sm" variant="outline">
                <Link to="/certifications">Add staff</Link>
              </Button>
            </div>
          </CardContent>
        )}
      </Card>

      <HowItWorks />

      <div className="grid gap-6 lg:grid-cols-[420px_1fr]">

        {/* ------------- LEFT: Open Shift Form ------------- */}
        <Card variant="feature">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <UserCheck className="h-5 w-5 text-primary" /> Open Shift
            </CardTitle>
            <CardDescription>Describe the shift and we'll rank caregivers instantly.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="client">Client name</Label>
              <Input id="client" value={clientName} onChange={e => setClientName(e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <div className="flex gap-2">
                <Input id="address" value={address} onChange={e => { setAddress(e.target.value); setCoords(null); }} placeholder="123 Main St, Columbus, OH" />
                <Button type="button" variant="outline" size="sm" onClick={handleGeocode} disabled={geocoding || !address.trim()}>
                  {geocoding ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <MapPin className="h-3.5 w-3.5" />}
                </Button>
              </div>
              {coords && (
                <p className="text-xs text-muted-foreground">Geocoded · {coords.lat.toFixed(3)}, {coords.lng.toFixed(3)}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label htmlFor="start">Start</Label>
                <Input id="start" type="datetime-local" value={startISO.slice(0, 16)} onChange={e => setStartISO(new Date(e.target.value).toISOString())} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end">End</Label>
                <Input id="end" type="datetime-local" value={endISO.slice(0, 16)} onChange={e => setEndISO(new Date(e.target.value).toISOString())} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Service line</Label>
              <Select value={serviceLine} onValueChange={(v) => setServiceLine(v as ServiceLine)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {SERVICE_LINES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Required certifications</Label>
              <div className="flex flex-wrap gap-2">
                {ALL_CERTS.map(c => {
                  const active = requiredCerts.includes(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => toggleCert(c)}
                      className={`text-xs px-2.5 py-1 rounded-full border transition ${active ? "bg-primary text-primary-foreground border-primary" : "bg-background border-border hover:bg-muted"}`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>Preferred gender</Label>
                <Select value={preferredGender} onValueChange={(v) => setPreferredGender(v as typeof preferredGender)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="no-preference">No preference</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="nonbinary">Nonbinary</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="lang">Preferred language</Label>
                <Input id="lang" value={preferredLanguage} onChange={e => setPreferredLanguage(e.target.value)} placeholder="e.g. Spanish" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="miles">Max travel ({maxMiles} mi)</Label>
              <Input id="miles" type="range" min={5} max={60} step={5} value={maxMiles} onChange={e => setMaxMiles(Number(e.target.value))} />
            </div>

            <div className="rounded-lg bg-muted/40 border p-3 text-xs text-muted-foreground space-y-1">
              <p className="font-medium text-foreground">Scoring weights</p>
              <p>Proximity 30 · Certs 25 · Availability 20 · Performance 15 · OT risk 10</p>
              <p>Missing required certs or a booking conflict will disqualify a caregiver.</p>
            </div>
          </CardContent>
        </Card>

        {/* ------------- RIGHT: Ranked Results ------------- */}
        <div className="space-y-4">
          {qualified.length === 0 && (
            <Card>
              <CardContent className="py-12 text-center">
                <AlertTriangle className="h-10 w-10 text-amber-500 mx-auto mb-3" />
                <h3 className="font-semibold mb-1">No qualified caregivers</h3>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  Every available caregiver was screened out — usually a missing cert or booking conflict.
                  Try loosening required certs or expanding the travel radius.
                </p>
              </CardContent>
            </Card>
          )}

          {qualified.map((m, idx) => <MatchCard key={m.caregiver.id} m={m} rank={idx + 1} onAssign={handleAssign} />)}

          {disqualified.length > 0 && (
            <Card className="border-dashed">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground">Screened out ({disqualified.length})</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {disqualified.map(d => (
                  <div key={d.caregiver.id} className="flex items-center justify-between text-sm">
                    <span className="font-medium">{d.caregiver.name}</span>
                    <span className="text-xs text-muted-foreground">{d.disqualifyReason}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function MatchCard({ m, rank, onAssign }: { m: MatchResult; rank: number; onAssign: (m: MatchResult) => void }) {
  const scoreColor =
    m.score >= 80 ? "text-emerald-600" :
    m.score >= 60 ? "text-amber-600" :
    "text-muted-foreground";

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: rank * 0.04 }}>
      <Card className={rank === 1 ? "border-primary/40 shadow-md" : ""}>
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            <div className="text-center shrink-0">
              <div className={`text-3xl font-bold ${scoreColor}`}>{m.score}</div>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">match</div>
              {rank === 1 && <Badge className="mt-1 text-[9px]">Top pick</Badge>}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <h3 className="font-semibold">{m.caregiver.name}</h3>
                  <p className="text-xs text-muted-foreground flex items-center gap-2 flex-wrap">
                    {m.caregiver.city && <><MapPin className="h-3 w-3 inline" />{m.caregiver.city}</>}
                    <Star className="h-3 w-3 inline text-amber-500 fill-amber-500" />
                    {m.caregiver.performanceRating.toFixed(1)}
                    <Clock className="h-3 w-3 inline" />{m.projectedWeeklyHours.toFixed(0)} hrs proj.
                  </p>
                </div>
                <Button size="sm" onClick={() => onAssign(m)}>
                  <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Assign
                </Button>
              </div>

              <TooltipProvider>
                <div className="grid grid-cols-5 gap-2 mt-3">
                  <ScoreBar icon={MapPin} label="Proximity" value={m.breakdown.proximity} max={30} tip={m.distanceMiles ? `${m.distanceMiles.toFixed(1)} mi away` : "No geocode"} />
                  <ScoreBar icon={ShieldCheck} label="Certs" value={m.breakdown.certifications} max={25} tip={m.caregiver.certifications.join(", ")} />
                  <ScoreBar icon={Clock} label="Availability" value={m.breakdown.availability} max={20} tip="Stated weekly windows" />
                  <ScoreBar icon={TrendingUp} label="Performance" value={m.breakdown.performance} max={15} tip={`${m.caregiver.performanceRating.toFixed(1)}/5 rating`} />
                  <ScoreBar icon={AlertTriangle} label="OT risk" value={m.breakdown.overtimeRisk} max={10} tip={`Projected ${m.projectedWeeklyHours.toFixed(0)} hrs`} />
                </div>
              </TooltipProvider>

              {m.flags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {m.flags.map((f, i) => <Badge key={i} variant="outline" className="text-[10px] font-normal">{f}</Badge>)}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function ScoreBar({ icon: Icon, label, value, max, tip }: { icon: typeof MapPin; label: string; value: number; max: number; tip: string }) {
  const pct = (value / max) * 100;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="space-y-1 cursor-help">
          <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <Icon className="h-3 w-3" />
            <span className="truncate">{label}</span>
          </div>
          <Progress value={pct} className="h-1.5" />
          <div className="text-[10px] font-medium text-right">{value}/{max}</div>
        </div>
      </TooltipTrigger>
      <TooltipContent><p className="text-xs">{tip}</p></TooltipContent>
    </Tooltip>
  );
}

function HowItWorks() {
  const [open, setOpen] = useState(false);
  const steps = [
    {
      n: 1,
      title: "Describe the open shift",
      body: "Enter the client, address, start/end times, service line, and any required certifications or preferences. Click the pin to geocode the address so proximity can be scored.",
    },
    {
      n: 2,
      title: "We rank your caregivers instantly",
      body: "Every available caregiver is scored 0–100 using a weighted model: Proximity 30, Certifications 25 (hard-fail if missing required), Availability 20 (hard-fail on conflict), Performance 15, Overtime risk 10.",
    },
    {
      n: 3,
      title: "Review the breakdown",
      body: "Each card shows the score plus per-criterion bars and flags (e.g. 'Missing MUI cert', 'Pushes weekly hours past 40'). Disqualified staff are listed separately so nothing is hidden.",
    },
    {
      n: 4,
      title: "Assign the best match",
      body: "Click Assign on the top pick. Today this fires a confirmation toast in demo mode. Once your staff_schedules table is wired up, the same button will write the shift assignment, notify the caregiver, and update the schedule in real time.",
    },
  ];
  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <Card variant="feature">
        <CollapsibleTrigger asChild>
          <button className="w-full flex items-center justify-between p-4 text-left hover:bg-muted/30 transition rounded-lg">
            <div className="flex items-center gap-2">
              <Info className="h-4 w-4 text-primary" />
              <span className="font-medium text-sm">How the AI Caregiver Matcher works (4 steps)</span>
            </div>
            <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="px-4 pb-4 space-y-3">
            <div className="grid gap-3 md:grid-cols-2">
              {steps.map(s => (
                <div key={s.n} className="flex gap-3 p-3 rounded-md bg-muted/40 border">
                  <div className="shrink-0 h-7 w-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold">
                    {s.n}
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm font-medium">{s.title}</div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{s.body}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="text-xs text-muted-foreground rounded-md border border-dashed p-3 bg-background">
              <strong className="text-foreground">Find it again:</strong> Sidebar → <em>HR</em> → <em>Manage</em> → <em>AI Caregiver Matcher</em>. Direct link: <code className="text-[11px]">/match</code>.
              <br />
              <strong className="text-foreground">Demo vs. live:</strong> The 12 caregivers shown are sample data. To go live, replace <code className="text-[11px]">DEMO_CAREGIVERS</code> with a query against your staff table (lat/lng, certs, weekly hours used, performance rating, availability windows) — the scoring engine works unchanged.
            </div>
          </div>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
