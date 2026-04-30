import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  ClipboardList,
  FileText,
  Car,
  AlertTriangle,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Info,
  ArrowLeft,
  Wand2,
  Pill,
  Flame,
  Activity,
  UserCheck,
  ClipboardCheck,
  ShieldCheck,
  GraduationCap,
  ScrollText,
  Utensils,
  Volume2,
  VolumeX,
  Pause,
  Play,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { createNaturalUtterance, waitForVoices } from "@/lib/speechUtils";

type FormKey =
  | "hpc"
  | "isp"
  | "transport"
  | "incident"
  | "mar"
  | "medError"
  | "fireDrill"
  | "behaviorAbc"
  | "shiftChange"
  | "ots"
  | "staffOnboarding"
  | "annualTraining"
  | "poc"
  | "hipaaBreach"
  | "mealHydration";

interface FieldGuide {
  name: string;
  label: string;
  type: "text" | "date" | "time" | "textarea";
  placeholder: string;
  hint: string;
  example: string;
}

interface FormStep {
  title: string;
  description: string;
  fields: FieldGuide[];
}

interface FormConfig {
  key: FormKey;
  title: string;
  shortTitle: string;
  description: string;
  icon: React.ElementType;
  gradient: string;
  estTime: string;
  liveFormPath: string;
  steps: FormStep[];
}

const FORMS: FormConfig[] = [
  {
    key: "hpc",
    title: "HPC Daily Log",
    shortTitle: "HPC Daily Log",
    description: "Document Homemaker/Personal Care services delivered each shift.",
    icon: ClipboardList,
    gradient: "from-blue-500 to-cyan-500",
    estTime: "5 min",
    liveFormPath: "/ehr",
    steps: [
      {
        title: "Step 1 — Who & When",
        description: "Identify the individual you served and the exact shift window. Times must match your EVV clock-in/out.",
        fields: [
          { name: "individualName", label: "Individual's Full Name", type: "text", placeholder: "Last name, First name", hint: "Use the full legal name as it appears on the ISP. No nicknames.", example: "Doe, Jane" },
          { name: "serviceDate", label: "Service Date", type: "date", placeholder: "", hint: "The actual date services were delivered — not the date you're filling this out.", example: new Date().toISOString().split("T")[0] },
          { name: "startTime", label: "Shift Start Time", type: "time", placeholder: "", hint: "Round to the nearest minute. Must match EVV clock-in within 15 minutes.", example: "09:00" },
          { name: "endTime", label: "Shift End Time", type: "time", placeholder: "", hint: "Time you finished delivering services and clocked out.", example: "13:00" },
        ],
      },
      {
        title: "Step 2 — Where & What",
        description: "Document the service location and the specific HPC tasks completed. Be specific — auditors look for measurable detail.",
        fields: [
          { name: "location", label: "Service Location", type: "text", placeholder: "Address or 'Individual's Home'", hint: "Where services were provided. If community-based, list the destination.", example: "Individual's Home — 123 Main St, Columbus OH" },
          { name: "servicesProvided", label: "Services Provided", type: "textarea", placeholder: "List each task performed...", hint: "Use bullet points. Cover personal care, homemaking, and any goal-directed tasks from the ISP.", example: "• Assisted with morning hygiene (showering, dressing, grooming)\n• Prepared breakfast and lunch\n• Light housekeeping (dishes, laundry, vacuuming)\n• Medication reminder at 10:00 AM\n• Practiced ISP goal: counting money for grocery trip" },
        ],
      },
      {
        title: "Step 3 — Outcome & Signature",
        description: "Capture how the individual responded and certify the log. This section is what protects you in a chart review.",
        fields: [
          { name: "individualResponse", label: "Individual's Response / Notable Events", type: "textarea", placeholder: "How did the individual respond? Any incidents?", hint: "Describe mood, engagement, refusals, or any unusual events. If nothing notable: 'No concerns; individual cooperative throughout shift.'", example: "Individual was engaged and in good spirits. Completed grocery counting goal with 2 prompts (down from 4 last week). No incidents to report." },
          { name: "staffSignature", label: "Staff Signature (Type Full Name)", type: "text", placeholder: "Your full legal name", hint: "Typing your name acts as your electronic signature certifying this log is accurate.", example: "Maria Rodriguez, DSP" },
        ],
      },
    ],
  },
  {
    key: "isp",
    title: "ISP Creator (Individual Service Plan)",
    shortTitle: "ISP Creator",
    description: "Build an Individual Service Plan aligned to outcomes & goals.",
    icon: FileText,
    gradient: "from-purple-500 to-pink-500",
    estTime: "15 min",
    liveFormPath: "/ehr",
    steps: [
      {
        title: "Step 1 — Individual Profile",
        description: "Capture the foundational identifiers. Every ISP starts with a clear picture of WHO the plan is for.",
        fields: [
          { name: "individualName", label: "Individual's Full Name", type: "text", placeholder: "Last name, First name", hint: "Match exactly to the County Board record and Medicaid card.", example: "Smith, Marcus" },
          { name: "dob", label: "Date of Birth", type: "date", placeholder: "", hint: "Used to verify Medicaid eligibility and age-appropriate services.", example: "1995-04-12" },
          { name: "ssaName", label: "SSA / Case Manager", type: "text", placeholder: "Service & Support Administrator", hint: "The County Board SSA who authorizes services. They must approve every ISP.", example: "Linda Carter, SSA — Franklin County BDD" },
          { name: "planEffectiveDate", label: "Plan Effective Date", type: "date", placeholder: "", hint: "First day this ISP is in force. Cannot be backdated.", example: new Date().toISOString().split("T")[0] },
        ],
      },
      {
        title: "Step 2 — Outcomes & Goals",
        description: "What does the individual want? Person-centered outcomes are required by Ohio DODD — write them in the individual's own voice.",
        fields: [
          { name: "personalOutcomes", label: "Personal Outcomes (in their words)", type: "textarea", placeholder: "What does the individual want to achieve?", hint: "Use first-person language. Tie to the 21 Council on Quality outcomes (work, friendships, choice, etc.).", example: "• I want to get a part-time job at the library\n• I want to learn to ride the COTA bus by myself\n• I want to invite my friend Tasha over for dinner once a month" },
          { name: "measurableGoals", label: "Measurable Goals & Action Steps", type: "textarea", placeholder: "Specific, measurable, time-bound goals...", hint: "Each goal must be SMART. Include who is responsible and how progress is measured.", example: "Goal 1: Marcus will independently navigate COTA Route 2 to the library by 06/30. DSP will accompany weekly, fading prompts from full to verbal-only over 8 weeks. Measured by # of unprompted bus actions." },
        ],
      },
      {
        title: "Step 3 — Services & Supports",
        description: "Authorize the specific services that will be billed against this plan.",
        fields: [
          { name: "authorizedServices", label: "Authorized Waiver Services", type: "textarea", placeholder: "List each service, units, and frequency...", hint: "Match the SSA's authorization exactly. Wrong units = billing recoupment.", example: "• Homemaker/Personal Care (HPC) — 20 hrs/week, T1019\n• Vocational Habilitation — 10 hrs/week, T2015\n• Non-Medical Transportation — 40 trips/month, T2003" },
          { name: "providerName", label: "Primary Provider Agency", type: "text", placeholder: "Your agency's legal name", hint: "Must match your Ohio DODD certification.", example: "Bright Path Community Services LLC" },
        ],
      },
      {
        title: "Step 4 — Signatures & Review",
        description: "An ISP is not active until the team signs. Lock the version and schedule the next review.",
        fields: [
          { name: "individualSignature", label: "Individual / Guardian Signature", type: "text", placeholder: "Type full name", hint: "Required. If guardian signs, note the guardianship type (full, limited, etc.).", example: "Marcus Smith (self)" },
          { name: "ssaSignature", label: "SSA Signature", type: "text", placeholder: "SSA full name", hint: "The County Board SSA must sign to authorize services for billing.", example: "Linda Carter, SSA" },
          { name: "nextReviewDate", label: "Next Annual Review Date", type: "date", placeholder: "", hint: "Maximum 365 days from effective date. Calendar a reminder 60 days prior.", example: new Date(Date.now() + 365 * 86400000).toISOString().split("T")[0] },
        ],
      },
    ],
  },
  {
    key: "transport",
    title: "Non-Medical Transportation Log",
    shortTitle: "Transportation Log",
    description: "Track non-medical transportation trips for billing & audit.",
    icon: Car,
    gradient: "from-emerald-500 to-teal-500",
    estTime: "3 min",
    liveFormPath: "/route-optimization",
    steps: [
      {
        title: "Step 1 — Trip Details",
        description: "Each trip gets one log entry. Round-trips count as TWO entries unless billed as round-trip code.",
        fields: [
          { name: "individualName", label: "Individual's Name", type: "text", placeholder: "Last name, First name", hint: "Only one individual per trip log unless group transportation is authorized.", example: "Doe, Jane" },
          { name: "tripDate", label: "Trip Date", type: "date", placeholder: "", hint: "Date of the actual trip.", example: new Date().toISOString().split("T")[0] },
          { name: "pickupTime", label: "Pickup Time", type: "time", placeholder: "", hint: "Time you began transport (engine on at pickup location).", example: "09:15" },
          { name: "dropoffTime", label: "Drop-off Time", type: "time", placeholder: "", hint: "Time you arrived at destination.", example: "09:42" },
        ],
      },
      {
        title: "Step 2 — Route & Mileage",
        description: "Auditors verify mileage against MapQuest/Google. Don't pad — recoupments are common here.",
        fields: [
          { name: "originAddress", label: "Origin Address", type: "text", placeholder: "Street, City, State", hint: "Full street address. 'Home' is not specific enough for an audit.", example: "456 Oak Ave, Columbus OH 43215" },
          { name: "destinationAddress", label: "Destination Address", type: "text", placeholder: "Street, City, State", hint: "Full street address of where you dropped off.", example: "Whitehall Library — 4445 E Broad St, Columbus OH" },
          { name: "mileage", label: "Total Miles", type: "text", placeholder: "Number of miles", hint: "Odometer end minus odometer start. Match within 10% of mapping software.", example: "8.2" },
          { name: "tripPurpose", label: "Trip Purpose", type: "textarea", placeholder: "Why this trip?", hint: "Tie to an ISP outcome. 'Errand' alone is not billable — name the specific community goal.", example: "Transport to public library to support ISP outcome #2 (community integration & literacy goal). Individual checked out 2 books and met with librarian for reading group sign-up." },
        ],
      },
      {
        title: "Step 3 — Driver Certification",
        description: "Sign and certify. Your signature attests the trip happened exactly as logged.",
        fields: [
          { name: "vehicleId", label: "Vehicle ID / License Plate", type: "text", placeholder: "Plate number or fleet ID", hint: "Required for fleet vehicles. For personal vehicles, list make/model and plate.", example: "Fleet #07 — Toyota Sienna, OH HJK-4421" },
          { name: "driverSignature", label: "Driver Signature (Type Full Name)", type: "text", placeholder: "Your full legal name", hint: "Electronic signature. You're certifying mileage, times, and purpose are accurate.", example: "Maria Rodriguez, DSP" },
        ],
      },
    ],
  },
  {
    key: "incident",
    title: "MUI / UI Incident Report",
    shortTitle: "Incident Report",
    description: "Log Major and Unusual Incidents per Ohio DODD requirements.",
    icon: AlertTriangle,
    gradient: "from-amber-500 to-red-500",
    estTime: "10 min",
    liveFormPath: "/incident-reporting",
    steps: [
      {
        title: "Step 1 — Incident Identification",
        description: "Per OAC 5123-17-02, you have 4 hours to notify your supervisor and 24 hours to file with the County Board for MUIs.",
        fields: [
          { name: "individualName", label: "Individual Involved", type: "text", placeholder: "Last name, First name", hint: "The person who experienced the incident. One report per individual.", example: "Doe, Jane" },
          { name: "incidentDate", label: "Date of Incident", type: "date", placeholder: "", hint: "When it actually happened (not when discovered, unless that's all you know).", example: new Date().toISOString().split("T")[0] },
          { name: "incidentTime", label: "Time of Incident", type: "time", placeholder: "", hint: "Approximate time. Mark 'unknown' in description if not observed.", example: "14:30" },
          { name: "incidentType", label: "Incident Category", type: "text", placeholder: "MUI category (e.g., Injury, Medication Error, Death)", hint: "Pick from the 13 MUI categories or 8 UI categories. When in doubt, file as MUI.", example: "MUI — Injury of Unknown Cause" },
        ],
      },
      {
        title: "Step 2 — What Happened",
        description: "Facts only. No speculation, no blame. Write what you observed and what was reported to you.",
        fields: [
          { name: "location", label: "Location of Incident", type: "text", placeholder: "Where did this occur?", hint: "Specific room/area. 'Day program' is not enough — say which room.", example: "Individual's bedroom at 123 Main St — bathroom, near tub" },
          { name: "description", label: "Factual Description", type: "textarea", placeholder: "Describe what happened, what you saw, what was said...", hint: "Use objective language. 'Individual stated...' or 'I observed...' Avoid 'seemed' or 'probably.'", example: "At approximately 2:30 PM, I (DSP M. Rodriguez) entered the bathroom after hearing a loud sound. I observed Jane Doe sitting on the bathroom floor next to the tub. Jane stated, 'I slipped getting out.' I observed a 2-inch red mark on her left elbow. No bleeding. Jane was alert and oriented and able to stand with one-person assist." },
          { name: "actionsTaken", label: "Immediate Actions Taken", type: "textarea", placeholder: "Step-by-step what you did...", hint: "Include first aid, who you called, time of each action. Auditors verify response time.", example: "2:31 PM — Assisted Jane to her chair. Applied cold compress to elbow.\n2:35 PM — Called supervisor T. Williams (notified per protocol).\n2:40 PM — Called Jane's emergency contact, sister Karen Doe.\n3:15 PM — Per supervisor, transported Jane to urgent care for evaluation." },
        ],
      },
      {
        title: "Step 3 — Notifications & Follow-Up",
        description: "DODD requires documented notification of specific parties within strict timelines. Miss one and the agency is cited.",
        fields: [
          { name: "supervisorNotified", label: "Supervisor Notified (Name & Time)", type: "text", placeholder: "Name + timestamp", hint: "Within 4 hours for MUI. Document NAME and EXACT TIME.", example: "Tracy Williams, Program Manager — notified 2:35 PM (5 min after incident)" },
          { name: "guardianNotified", label: "Guardian / Family Notified", type: "text", placeholder: "Name + timestamp", hint: "Required notification party. Document who, when, and how (call, text, in-person).", example: "Karen Doe (sister/guardian) — called 2:40 PM, spoke directly. Verbal acknowledgment received." },
          { name: "countyBoardNotified", label: "County Board MUI Coordinator", type: "text", placeholder: "Name + timestamp", hint: "Within 24 hours for MUI. Filed via the County Board's reporting portal or phone.", example: "Filed via Franklin County BDD MUI Portal — confirmation #FC-2026-0419, 4:12 PM same day." },
          { name: "reporterSignature", label: "Reporter Signature", type: "text", placeholder: "Your full legal name + role", hint: "You are certifying every fact above. False reporting is a chargeable offense.", example: "Maria Rodriguez, DSP" },
        ],
      },
    ],
  },
];

function buildEmpty(form: FormConfig): Record<string, string> {
  const empty: Record<string, string> = {};
  form.steps.forEach((s) => s.fields.forEach((f) => (empty[f.name] = "")));
  return empty;
}

export default function FormsWalkthroughPage() {
  const [activeKey, setActiveKey] = useState<FormKey | null>(null);
  const [step, setStep] = useState(0);
  const [data, setData] = useState<Record<string, string>>({});

  const activeForm = FORMS.find((f) => f.key === activeKey) ?? null;

  const handleSelectForm = (key: FormKey) => {
    const form = FORMS.find((f) => f.key === key)!;
    setActiveKey(key);
    setStep(0);
    setData(buildEmpty(form));
  };

  const fillExample = () => {
    if (!activeForm) return;
    const filled = { ...data };
    activeForm.steps[step].fields.forEach((f) => {
      filled[f.name] = f.example;
    });
    setData(filled);
    toast.success("Example data filled in", { description: "Review each field to see how a real entry looks." });
  };

  const next = () => {
    if (!activeForm) return;
    if (step < activeForm.steps.length - 1) {
      setStep(step + 1);
    } else {
      toast.success("Walkthrough complete!", {
        description: `You've seen every section of the ${activeForm.shortTitle}.`,
      });
      setActiveKey(null);
      setData({});
      setStep(0);
    }
  };

  const back = () => {
    if (step > 0) setStep(step - 1);
  };

  // ============ HUB VIEW ============
  if (!activeForm) {
    return (
      <div className="container mx-auto px-4 py-10 max-w-6xl">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <Badge variant="secondary" className="gap-1 mb-3">
            <Sparkles className="h-3 w-3" /> Interactive Walkthroughs
          </Badge>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Forms & Templates Demo</h1>
          <p className="text-muted-foreground max-w-2xl">
            Step-by-step demos of every electronic form in FocusOS™. Click a card to walk through each
            field, see compliant examples, and learn what auditors look for.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FORMS.map((card, idx) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.key}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.08 }}
              >
                <Card
                  onClick={() => handleSelectForm(card.key)}
                  className="cursor-pointer hover:shadow-lg transition-all hover:-translate-y-0.5 h-full"
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className={`p-3 rounded-xl bg-gradient-to-br ${card.gradient} text-white shadow-md`}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <Badge>Interactive Demo</Badge>
                    </div>
                    <CardTitle className="mt-3">{card.title}</CardTitle>
                    <CardDescription>{card.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">⏱ ~{card.estTime} • {card.steps.length} steps</span>
                      <span className="text-primary font-medium flex items-center gap-1">
                        Start walkthrough <ChevronRight className="h-4 w-4" />
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  }

  // ============ WALKTHROUGH VIEW ============
  const currentStep = activeForm.steps[step];
  const progress = ((step + 1) / activeForm.steps.length) * 100;

  return (
    <div className="container mx-auto px-4 py-10 max-w-3xl">
      <Button variant="ghost" size="sm" onClick={() => setActiveKey(null)} className="mb-4 -ml-2">
        <ArrowLeft className="h-4 w-4 mr-1" /> Back to all forms
      </Button>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <Badge variant="secondary">{activeForm.shortTitle} Walkthrough</Badge>
          <span className="text-xs text-muted-foreground">
            Step {step + 1} of {activeForm.steps.length}
          </span>
        </div>
        <Progress value={progress} className="h-1.5" />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${activeForm.key}-${step}`}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.25 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>{currentStep.title}</CardTitle>
              <CardDescription>{currentStep.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex justify-end">
                <Button variant="outline" size="sm" onClick={fillExample} className="gap-2">
                  <Wand2 className="h-4 w-4" /> Fill with example
                </Button>
              </div>

              {currentStep.fields.map((field) => (
                <div key={field.name} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label htmlFor={field.name}>{field.label}</Label>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button type="button" className="text-muted-foreground hover:text-primary">
                          <Info className="h-3.5 w-3.5" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="right" className="max-w-xs">
                        <p className="text-xs">{field.hint}</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>

                  {field.type === "textarea" ? (
                    <Textarea
                      id={field.name}
                      value={data[field.name] ?? ""}
                      onChange={(e) => setData({ ...data, [field.name]: e.target.value })}
                      placeholder={field.placeholder}
                      rows={5}
                    />
                  ) : (
                    <Input
                      id={field.name}
                      type={field.type}
                      value={data[field.name] ?? ""}
                      onChange={(e) => setData({ ...data, [field.name]: e.target.value })}
                      placeholder={field.placeholder}
                    />
                  )}

                  <p className="text-xs text-muted-foreground flex items-start gap-1.5">
                    <Info className="h-3 w-3 mt-0.5 shrink-0" />
                    {field.hint}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center justify-between mt-6">
        <Button variant="ghost" onClick={back} disabled={step === 0}>
          <ChevronLeft className="h-4 w-4 mr-1" /> Back
        </Button>
        <Button onClick={next} className="gap-1">
          {step === activeForm.steps.length - 1 ? (
            <>Finish <CheckCircle2 className="h-4 w-4" /></>
          ) : (
            <>Next Step <ChevronRight className="h-4 w-4" /></>
          )}
        </Button>
      </div>

      <p className="text-xs text-center text-muted-foreground mt-6">
        This is a training demo. No data is saved.{" "}
        <Link to={activeForm.liveFormPath} className="text-primary hover:underline">
          Go to the live form →
        </Link>
      </p>
    </div>
  );
}
