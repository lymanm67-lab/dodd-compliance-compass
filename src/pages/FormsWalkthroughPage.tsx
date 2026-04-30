import { useState } from "react";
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
} from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";

type FormKey = "hpc" | "isp" | "transport" | "incident";

interface FormCard {
  key: FormKey;
  title: string;
  description: string;
  icon: React.ElementType;
  gradient: string;
  status: "live" | "soon";
  estTime: string;
}

const FORM_CARDS: FormCard[] = [
  {
    key: "hpc",
    title: "HPC Daily Log",
    description: "Document Homemaker/Personal Care services delivered each shift.",
    icon: ClipboardList,
    gradient: "from-blue-500 to-cyan-500",
    status: "live",
    estTime: "5 min",
  },
  {
    key: "isp",
    title: "ISP Creator",
    description: "Build an Individual Service Plan aligned to outcomes & goals.",
    icon: FileText,
    gradient: "from-purple-500 to-pink-500",
    status: "soon",
    estTime: "15 min",
  },
  {
    key: "transport",
    title: "Transportation Log",
    description: "Track non-medical transportation trips for billing & audit.",
    icon: Car,
    gradient: "from-emerald-500 to-teal-500",
    status: "soon",
    estTime: "3 min",
  },
  {
    key: "incident",
    title: "Incident Report (MUI/UI)",
    description: "Log Major and Unusual Incidents per Ohio DODD requirements.",
    icon: AlertTriangle,
    gradient: "from-amber-500 to-red-500",
    status: "soon",
    estTime: "10 min",
  },
];

interface FieldGuide {
  name: keyof HPCFormData;
  label: string;
  type: "text" | "date" | "time" | "textarea";
  placeholder: string;
  hint: string;
  example: string;
}

interface HPCFormData {
  individualName: string;
  serviceDate: string;
  startTime: string;
  endTime: string;
  location: string;
  servicesProvided: string;
  individualResponse: string;
  staffSignature: string;
}

const HPC_STEPS: { title: string; description: string; fields: FieldGuide[] }[] = [
  {
    title: "Step 1 — Who & When",
    description: "Identify the individual you served and the exact shift window. Times must match your EVV clock-in/out.",
    fields: [
      {
        name: "individualName",
        label: "Individual's Full Name",
        type: "text",
        placeholder: "Last name, First name",
        hint: "Use the full legal name as it appears on the ISP. No nicknames.",
        example: "Doe, Jane",
      },
      {
        name: "serviceDate",
        label: "Service Date",
        type: "date",
        placeholder: "",
        hint: "The actual date services were delivered — not the date you're filling this out.",
        example: new Date().toISOString().split("T")[0],
      },
      {
        name: "startTime",
        label: "Shift Start Time",
        type: "time",
        placeholder: "",
        hint: "Round to the nearest minute. Must match EVV clock-in within 15 minutes.",
        example: "09:00",
      },
      {
        name: "endTime",
        label: "Shift End Time",
        type: "time",
        placeholder: "",
        hint: "Time you finished delivering services and clocked out.",
        example: "13:00",
      },
    ],
  },
  {
    title: "Step 2 — Where & What",
    description: "Document the service location and the specific HPC tasks completed. Be specific — auditors look for measurable detail.",
    fields: [
      {
        name: "location",
        label: "Service Location",
        type: "text",
        placeholder: "Address or 'Individual's Home'",
        hint: "Where services were provided. If community-based, list the destination.",
        example: "Individual's Home — 123 Main St, Columbus OH",
      },
      {
        name: "servicesProvided",
        label: "Services Provided",
        type: "textarea",
        placeholder: "List each task performed...",
        hint: "Use bullet points. Cover personal care, homemaking, and any goal-directed tasks from the ISP.",
        example:
          "• Assisted with morning hygiene (showering, dressing, grooming)\n• Prepared breakfast and lunch\n• Light housekeeping (dishes, laundry, vacuuming)\n• Medication reminder at 10:00 AM\n• Practiced ISP goal: counting money for grocery trip",
      },
    ],
  },
  {
    title: "Step 3 — Outcome & Signature",
    description: "Capture how the individual responded and certify the log. This section is what protects you in a chart review.",
    fields: [
      {
        name: "individualResponse",
        label: "Individual's Response / Notable Events",
        type: "textarea",
        placeholder: "How did the individual respond? Any incidents?",
        hint: "Describe mood, engagement, refusals, or any unusual events. If nothing notable: 'No concerns; individual cooperative throughout shift.'",
        example:
          "Individual was engaged and in good spirits. Completed grocery counting goal with 2 prompts (down from 4 last week). No incidents to report.",
      },
      {
        name: "staffSignature",
        label: "Staff Signature (Type Full Name)",
        type: "text",
        placeholder: "Your full legal name",
        hint: "Typing your name acts as your electronic signature certifying this log is accurate.",
        example: "Maria Rodriguez, DSP",
      },
    ],
  },
];

const EMPTY_FORM: HPCFormData = {
  individualName: "",
  serviceDate: "",
  startTime: "",
  endTime: "",
  location: "",
  servicesProvided: "",
  individualResponse: "",
  staffSignature: "",
};

export default function FormsWalkthroughPage() {
  const [activeForm, setActiveForm] = useState<FormKey | null>(null);
  const [step, setStep] = useState(0);
  const [data, setData] = useState<HPCFormData>(EMPTY_FORM);

  const handleSelectForm = (key: FormKey) => {
    const card = FORM_CARDS.find((c) => c.key === key);
    if (card?.status === "soon") {
      toast.info(`${card.title} walkthrough coming soon`, {
        description: "We're building this next. The HPC Daily Log demo is live now.",
      });
      return;
    }
    setActiveForm(key);
    setStep(0);
    setData(EMPTY_FORM);
  };

  const fillExample = () => {
    const filled = { ...data };
    HPC_STEPS[step].fields.forEach((f) => {
      filled[f.name] = f.example;
    });
    setData(filled);
    toast.success("Example data filled in", { description: "Review each field to see how a real entry looks." });
  };

  const next = () => {
    if (step < HPC_STEPS.length - 1) {
      setStep(step + 1);
    } else {
      toast.success("Walkthrough complete!", {
        description: "You've seen every section of the HPC Daily Log.",
      });
      setActiveForm(null);
      setData(EMPTY_FORM);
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
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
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
          {FORM_CARDS.map((card, idx) => {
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
                      <div
                        className={`p-3 rounded-xl bg-gradient-to-br ${card.gradient} text-white shadow-md`}
                      >
                        <Icon className="h-6 w-6" />
                      </div>
                      <Badge variant={card.status === "live" ? "default" : "outline"}>
                        {card.status === "live" ? "Interactive Demo" : "Coming Soon"}
                      </Badge>
                    </div>
                    <CardTitle className="mt-3">{card.title}</CardTitle>
                    <CardDescription>{card.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">⏱ ~{card.estTime} to complete</span>
                      <span className="text-primary font-medium flex items-center gap-1">
                        {card.status === "live" ? "Start walkthrough" : "Notify me"}
                        <ChevronRight className="h-4 w-4" />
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

  // ============ HPC WALKTHROUGH VIEW ============
  const currentStep = HPC_STEPS[step];
  const progress = ((step + 1) / HPC_STEPS.length) * 100;

  return (
    <div className="container mx-auto px-4 py-10 max-w-3xl">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setActiveForm(null)}
        className="mb-4 -ml-2"
      >
        <ArrowLeft className="h-4 w-4 mr-1" /> Back to all forms
      </Button>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <Badge variant="secondary">HPC Daily Log Walkthrough</Badge>
          <span className="text-xs text-muted-foreground">
            Step {step + 1} of {HPC_STEPS.length}
          </span>
        </div>
        <Progress value={progress} className="h-1.5" />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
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
                      value={data[field.name]}
                      onChange={(e) => setData({ ...data, [field.name]: e.target.value })}
                      placeholder={field.placeholder}
                      rows={5}
                    />
                  ) : (
                    <Input
                      id={field.name}
                      type={field.type}
                      value={data[field.name]}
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
          {step === HPC_STEPS.length - 1 ? (
            <>
              Finish <CheckCircle2 className="h-4 w-4" />
            </>
          ) : (
            <>
              Next Step <ChevronRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </div>

      <p className="text-xs text-center text-muted-foreground mt-6">
        This is a training demo. No data is saved.{" "}
        <Link to="/ehr" className="text-primary hover:underline">
          Go to the live form →
        </Link>
      </p>
    </div>
  );
}
