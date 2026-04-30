import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  FileText,
  ClipboardList,
  AlertTriangle,
  Car,
  Stethoscope,
  Users,
  ShieldCheck,
  Pill,
  CalendarCheck,
  GraduationCap,
  Receipt,
  ClipboardCheck,
  HeartPulse,
  FileSignature,
  ArrowRight,
  Info,
  PenLine,
} from "lucide-react";

interface FormItem {
  title: string;
  description: string;
  icon: any;
  iconColor: string;
  route: string;
  badge?: string;
  citation: string;
  citationDetail?: string;
  status: "live" | "in-app" | "guide";
}

interface FormCategory {
  title: string;
  description: string;
  items: FormItem[];
}

const CATEGORIES: FormCategory[] = [
  {
    title: "Daily Service Documentation",
    description: "Forms staff complete during or after each shift",
    items: [
      {
        title: "HPC Daily Service Log",
        description: "Document Homemaker/Personal Care services with EVV match.",
        icon: ClipboardList,
        iconColor: "text-blue-500",
        route: "/ehr",
        badge: "Required",
        citation: "OAC 5123-9-30",
        citationDetail: "Homemaker/Personal Care service documentation per Ohio DODD HPC rule.",
        status: "live",
      },
      {
        title: "Transportation / Trip Log",
        description: "Mileage, trip purpose, and route documentation.",
        icon: Car,
        iconColor: "text-amber-500",
        route: "/route-optimization",
        badge: "Required",
        citation: "OAC 5123-9-18",
        citationDetail: "Non-medical transportation documentation per DODD waiver service rule.",
        status: "live",
      },
      {
        title: "EVV Visit Verification",
        description: "Electronic Visit Verification check-in/check-out.",
        icon: ShieldCheck,
        iconColor: "text-emerald-500",
        route: "/evv",
        badge: "Required",
        citation: "21st Century Cures Act §12006 / OAC 5160-1-40",
        citationDetail: "Federal EVV mandate enforced by Ohio Medicaid for personal care & home health.",
        status: "live",
      },
      {
        title: "Medication Administration Record (MAR)",
        description: "Track medication delivery and refusals.",
        icon: Pill,
        iconColor: "text-rose-500",
        route: "/ehr?tab=mar",
        badge: "Required",
        citation: "OAC 5123-6-04 / ORC 5123.41",
        citationDetail: "DODD certified medication administration documentation requirements.",
        status: "live",
      },
    ],
  },
  {
    title: "Person-Centered Planning",
    description: "Individual plans, goals, and outcomes tracking",
    items: [
      {
        title: "ISP Creator (Individual Service Plan)",
        description: "Build & maintain person-centered service plans.",
        icon: FileText,
        iconColor: "text-indigo-500",
        route: "/ehr?tab=isp",
        badge: "Required",
        citation: "OAC 5123-4-02",
        citationDetail: "Person-centered planning and Individual Service Plan requirements per DODD.",
        status: "live",
      },
      {
        title: "Outcome Tracking (OTS)",
        description: "Document progress on ISP goals and outcomes.",
        icon: ClipboardCheck,
        iconColor: "text-teal-500",
        route: "/ehr?tab=outcomes",
        citation: "OAC 5123-4-02(F) / DODD OTS Tool",
        citationDetail: "Outcome Tracking System metrics required for waiver providers.",
        status: "live",
      },
      {
        title: "Care Plans & E-Signature",
        description: "Capture client/guardian signatures on plans.",
        icon: FileSignature,
        iconColor: "text-purple-500",
        route: "/ehr?tab=care-plans",
        citation: "OAC 5123-4-02(D)",
        citationDetail: "Individual/guardian signature on ISP required at minimum annually.",
        status: "live",
      },
    ],
  },
  {
    title: "Compliance & Incident Reporting",
    description: "Mandatory regulatory forms and notifications",
    items: [
      {
        title: "MUI / UI Incident Report",
        description: "Major/Unusual Incidents — strict reporting deadlines apply.",
        icon: AlertTriangle,
        iconColor: "text-orange-500",
        route: "/incident-reporting",
        badge: "24hr Deadline",
        citation: "OAC 5123-17-02",
        citationDetail: "DODD MUI/UI rule. Report to County Board within 24 hours for MUIs; 3 business days for UIs.",
        status: "live",
      },
      {
        title: "Plan of Correction (POC)",
        description: "Respond to citations with corrective action plans.",
        icon: PenLine,
        iconColor: "text-red-500",
        route: "/poc-helper",
        citation: "OAC 5123-2-08 / 5123-2-09",
        citationDetail: "DODD provider compliance reviews and Plan of Correction requirements.",
        status: "live",
      },
      {
        title: "Site Visit / Audit Prep",
        description: "Pre-audit readiness checklist and document upload.",
        icon: ShieldCheck,
        iconColor: "text-cyan-500",
        route: "/site-prep",
        citation: "OAC 5123-2-08",
        citationDetail: "DODD provider compliance review (site visit) preparation.",
        status: "live",
      },
    ],
  },
  {
    title: "Clinical Documentation",
    description: "Health, nursing, and home health forms",
    items: [
      {
        title: "OASIS-E1 (Home Health)",
        description: "Medicare clinical assessment for HHAs.",
        icon: Stethoscope,
        iconColor: "text-blue-600",
        route: "/oasis-clinical",
        citation: "42 CFR §484.55 / CMS OASIS-E1",
        citationDetail: "Federal Medicare Conditions of Participation for Home Health Agencies.",
        status: "live",
      },
      {
        title: "Nursing Notes & Assessments",
        description: "Skilled nursing visit documentation.",
        icon: HeartPulse,
        iconColor: "text-pink-500",
        route: "/ehr?tab=nursing",
        citation: "OAC 5123-9-32 / ORC 4723",
        citationDetail: "DODD nursing service documentation and Ohio Nurse Practice Act.",
        status: "live",
      },
    ],
  },
  {
    title: "HR & Staff Forms",
    description: "Employee onboarding, training, and personnel files",
    items: [
      {
        title: "Staff Onboarding Packet",
        description: "I-9, W-4, BCI/FBI, direct deposit, handbook acknowledgment.",
        icon: Users,
        iconColor: "text-violet-500",
        route: "/staff-onboarding",
        citation: "OAC 5123-2-02 / ORC 5123.081",
        citationDetail: "DODD background check (BCI/FBI) and Registry of Unemployable Individuals review.",
        status: "live",
      },
      {
        title: "Training Matrix & Certifications",
        description: "Track DSP training, CPR, First Aid, MUI training.",
        icon: GraduationCap,
        iconColor: "text-green-500",
        route: "/training-matrix",
        citation: "OAC 5123-2-09",
        citationDetail: "DODD-required initial and annual DSP training (8-hour initial + 8-hour annual).",
        status: "live",
      },
      {
        title: "Certifications Tracker",
        description: "Monitor expirations for staff credentials.",
        icon: CalendarCheck,
        iconColor: "text-yellow-600",
        route: "/certifications",
        citation: "OAC 5123-2-09 / 5123-2-08",
        citationDetail: "Ongoing certification compliance tracked during DODD compliance reviews.",
        status: "live",
      },
      {
        title: "HR Hub (PTO, Reviews, Org Chart)",
        description: "Performance reviews, time-off requests, disciplinary forms.",
        icon: Users,
        iconColor: "text-fuchsia-500",
        route: "/hr-hub",
        citation: "Ohio ORC 4111 / FLSA",
        citationDetail: "Ohio wage & hour law and federal Fair Labor Standards Act recordkeeping.",
        status: "live",
      },
    ],
  },
  {
    title: "Billing & Financial",
    description: "Claims, expenses, and reimbursement forms",
    items: [
      {
        title: "Waiver Billing / 837P Claims",
        description: "Submit Medicaid waiver claims and MCO billing.",
        icon: Receipt,
        iconColor: "text-emerald-600",
        route: "/billing",
        citation: "OAC 5160-1-19 / DODD MITS",
        citationDetail: "Ohio Medicaid 837P claim submission via MITS for waiver services.",
        status: "live",
      },
      {
        title: "Expense / Receipt Submission",
        description: "AI-powered receipt scanning and reimbursement.",
        icon: Receipt,
        iconColor: "text-lime-500",
        route: "/expenses",
        citation: "IRS Pub 463 / OAC 5123-9-18",
        citationDetail: "IRS substantiation for business expenses; DODD transportation reimbursement docs.",
        status: "live",
      },
    ],
  },
];

export default function OperationsFormsHubPage() {
  const totalForms = CATEGORIES.reduce((sum, c) => sum + c.items.length, 0);

  return (
    <div className="min-h-screen bg-background">
      <main className="container px-4 py-6 max-w-7xl mx-auto">
        {/* Header */}
        <section className="mb-6">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <Badge variant="outline" className="gap-1">
              <FileText className="h-3 w-3" />
              Operations
            </Badge>
            <Badge className="bg-primary/10 text-primary border-primary/20">
              {totalForms} live forms
            </Badge>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-foreground flex items-center gap-3">
            <FileText className="h-7 w-7 sm:h-9 sm:w-9 text-primary flex-shrink-0" />
            Forms Hub
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-2 max-w-3xl">
            Every electronic form your agency and staff need — daily logs, ISPs, incident reports,
            HR paperwork, billing, and clinical documentation. All forms save to your live records.
          </p>

          <Alert className="mt-4 border-blue-500/30 bg-blue-500/5">
            <Info className="h-4 w-4 text-blue-600" />
            <AlertTitle className="text-blue-700 dark:text-blue-400 font-semibold text-sm">
              Need a tutorial first?
            </AlertTitle>
            <AlertDescription className="text-blue-600 dark:text-blue-300 text-sm">
              Try the{" "}
              <Link to="/forms-walkthrough" className="font-semibold underline">
                Forms Walkthrough
              </Link>{" "}
              for guided demos with sample data before filling out live forms.
            </AlertDescription>
          </Alert>
        </section>

        {/* Categories */}
        {CATEGORIES.map((category, ci) => (
          <motion.section
            key={category.title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: ci * 0.05 }}
            className="mb-8"
          >
            <div className="mb-3">
              <h2 className="font-display text-lg sm:text-xl font-bold text-foreground">
                {category.title}
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground">{category.description}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {category.items.map((item) => {
                const Icon = item.icon;
                return (
                  <Card
                    key={item.title}
                    className="hover:shadow-lg hover:border-primary/30 transition-all"
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <div
                          className={`w-10 h-10 rounded-lg bg-muted flex items-center justify-center flex-shrink-0`}
                        >
                          <Icon className={`h-5 w-5 ${item.iconColor}`} />
                        </div>
                        {item.badge && (
                          <Badge
                            variant={item.badge.includes("Deadline") ? "destructive" : "secondary"}
                            className="text-xs"
                          >
                            {item.badge}
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="text-base mt-2">{item.title}</CardTitle>
                      <CardDescription className="text-xs">{item.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0 space-y-2">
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
                      <Button asChild size="sm" variant="outline" className="w-full">
                        <Link to={item.route}>
                          Open form
                          <ArrowRight className="h-3.5 w-3.5 ml-1" />
                        </Link>
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </motion.section>
        ))}
      </main>
    </div>
  );
}
