import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { FileText, Info, ArrowRight, ArrowLeft, ListChecks, FileSignature, ClipboardCheck, AlertTriangle, ShieldCheck, Pill, Users, Award } from "lucide-react";
import {
  FORM_CATEGORIES,
  FORMS_BY_CATEGORY,
  OPERATIONS_FORMS,
  type OperationsFormDef,
} from "@/config/operationsFormsRegistry";
import { FormSubmitDialog } from "@/components/forms/FormSubmitDialog";

const CATEGORY_DESC: Record<string, string> = {
  "Daily Service Documentation": "Forms staff complete during or after each shift",
  "Incident & Safety": "MUI/UI, drills, vehicle, restraint & safety reporting",
  "Person-Centered Planning": "ISP, OTS, discovery, and rights documentation",
  "Medication": "MAR, errors, PRN, counts, refusals, disposal",
  "Staff / HR Reporting": "Time, training, supervision, injury, exit",
  "Compliance & Quality": "POC, mock audits, HIPAA, attestation, insurance",
};

// Per-card helper text — explains when to use each form
const PURPOSE_BY_CATEGORY: Record<string, string> = {
  "Daily Service Documentation": "Use after each shift or service event",
  "Incident & Safety": "Use immediately when an incident or safety event occurs",
  "Person-Centered Planning": "Use during planning meetings or annual reviews",
  "Medication": "Use at every med pass or medication-related event",
  "Staff / HR Reporting": "Use for staff time, training, or HR events",
  "Compliance & Quality": "Use for audits, citations, and quality reviews",
};

// 5-step Forms workflow stepper
const FORMS_WORKFLOW = [
  { num: 1, label: "Onboard Staff", desc: "Hire, train & credential new staff", icon: Users, category: "Staff / HR Reporting" },
  { num: 2, label: "Daily Service", desc: "Document shifts, EVV & ISP delivery", icon: ClipboardCheck, category: "Daily Service Documentation" },
  { num: 3, label: "Medication & Safety", desc: "MAR, incidents, MUI/UI reports", icon: Pill, category: "Medication" },
  { num: 4, label: "Person-Centered", desc: "ISP, OTS & rights documentation", icon: ShieldCheck, category: "Person-Centered Planning" },
  { num: 5, label: "Compliance & POC", desc: "Audits, HIPAA & corrective actions", icon: Award, category: "Compliance & Quality" },
];

export default function OperationsFormsHubPage() {
  const [activeForm, setActiveForm] = useState<OperationsFormDef | null>(null);
  const [open, setOpen] = useState(false);

  const openForm = (f: OperationsFormDef) => {
    setActiveForm(f);
    setOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <main className="container px-4 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2 mb-4">
          <Button asChild variant="ghost" size="sm">
            <Link to="/">
              <ArrowLeft className="h-4 w-4 mr-1" /> Back to Operations
            </Link>
          </Button>
        </div>
        <section className="mb-6">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <Badge variant="outline" className="gap-1">
              <FileText className="h-3 w-3" />
              Operations
            </Badge>
            <Badge className="bg-primary/10 text-primary border-primary/20">
              {OPERATIONS_FORMS.length} electronic forms
            </Badge>
            <Badge variant="outline" className="gap-1 text-emerald-700 border-emerald-300 bg-emerald-50">
              <FileSignature className="h-3 w-3" />
              E-signature ready
            </Badge>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-foreground flex items-center gap-3">
            <FileText className="h-7 w-7 sm:h-9 sm:w-9 text-primary flex-shrink-0" />
            Forms Hub
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-2 max-w-3xl">
            Every DODD-compliant form your agency needs — submit electronically, auto-notify
            supervisors, and keep an immutable audit log for surveyors.
          </p>

          <div className="flex flex-wrap gap-2 mt-4">
            <Button asChild variant="default" size="sm">
              <Link to="/operations/forms/log">
                <ListChecks className="h-4 w-4 mr-1.5" />
                View Submission Log
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/forms-walkthrough">Forms Walkthrough</Link>
            </Button>
          </div>

          <Alert className="mt-4 border-blue-500/30 bg-blue-500/5">
            <Info className="h-4 w-4 text-blue-600" />
            <AlertTitle className="text-blue-700 dark:text-blue-400 font-semibold text-sm">
              How submissions work
            </AlertTitle>
            <AlertDescription className="text-blue-600 dark:text-blue-300 text-sm">
              Each form submits electronically, sends an email to the supervisor you specify, and
              records an immutable audit entry tagged to its OAC/DODD citation.
            </AlertDescription>
          </Alert>
        </section>

        {/* Numbered Forms Workflow Stepper */}
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 rounded-lg border bg-card p-3 sm:p-4"
        >
          <p className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wide">
            Start Here — Forms Workflow
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {FORMS_WORKFLOW.map((step) => {
              const Icon = step.icon;
              return (
                <a
                  key={step.num}
                  href={`#category-${step.category.replace(/\s+/g, "-").toLowerCase()}`}
                  className="text-left rounded-md border border-border bg-background hover:border-primary/50 hover:bg-accent p-2 transition-all"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex-shrink-0">
                      {step.num}
                    </span>
                    <Icon className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                    <span className="text-xs font-semibold truncate">{step.label}</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground leading-tight">{step.desc}</p>
                </a>
              );
            })}
          </div>
        </motion.section>

        {FORM_CATEGORIES.map((category, ci) => {
          const items = FORMS_BY_CATEGORY[category] || [];
          if (items.length === 0) return null;
          return (
            <motion.section
              key={category}
              id={`category-${category.replace(/\s+/g, "-").toLowerCase()}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: ci * 0.05 }}
              className="mb-8 scroll-mt-20"
            >
              <div className="mb-3 flex items-end justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-foreground">
                    {category}
                  </h2>
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    {CATEGORY_DESC[category]}
                  </p>
                </div>
                <Badge variant="secondary" className="text-[10px]">
                  {items.length} forms
                </Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {items.map((item) => (
                  <Card
                    key={item.key}
                    className="hover:shadow-lg hover:border-primary/30 transition-all flex flex-col"
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <FileText className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          {item.badge && (
                            <Badge
                              variant={
                                item.badge.includes("Deadline") ? "destructive" : "secondary"
                              }
                              className="text-[10px]"
                            >
                              {item.badge}
                            </Badge>
                          )}
                          {item.requiresSignature && (
                            <Badge variant="outline" className="text-[10px] gap-0.5">
                              <FileSignature className="h-2.5 w-2.5" /> Sig
                            </Badge>
                          )}
                        </div>
                      </div>
                      <CardTitle className="text-sm mt-2 leading-snug">{item.title}</CardTitle>
                      <CardDescription className="text-xs">
                        {item.fields.length} fields
                        {item.defaultPeriod && ` · ${item.defaultPeriod}`}
                      </CardDescription>
                      <p className="text-[11px] text-muted-foreground/90 mt-1.5 leading-snug italic">
                        💡 {PURPOSE_BY_CATEGORY[category]}
                      </p>
                    </CardHeader>
                    <CardContent className="pt-0 mt-auto space-y-2">
                      <TooltipProvider delayDuration={150}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              type="button"
                              className="w-full text-left text-[10px] uppercase tracking-wide font-semibold text-muted-foreground bg-muted/50 hover:bg-muted rounded px-2 py-1.5 border border-border/50 cursor-help"
                            >
                              <span className="text-primary">📜</span> {item.citation}
                            </button>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="max-w-xs text-xs">
                            {item.citationDetail || item.citation}
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                      <Button
                        size="sm"
                        className="w-full"
                        onClick={() => openForm(item)}
                      >
                        Open form
                        <ArrowRight className="h-3.5 w-3.5 ml-1" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </motion.section>
          );
        })}
      </main>

      <FormSubmitDialog form={activeForm} open={open} onOpenChange={setOpen} />
    </div>
  );
}
