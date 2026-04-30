import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
        status: "live",
      },
      {
        title: "Transportation / Trip Log",
        description: "Mileage, trip purpose, and route documentation.",
        icon: Car,
        iconColor: "text-amber-500",
        route: "/route-optimization",
        badge: "Required",
        status: "live",
      },
      {
        title: "EVV Visit Verification",
        description: "Electronic Visit Verification check-in/check-out.",
        icon: ShieldCheck,
        iconColor: "text-emerald-500",
        route: "/evv",
        badge: "Required",
        status: "live",
      },
      {
        title: "Medication Administration Record (MAR)",
        description: "Track medication delivery and refusals per OAC 5123-6-04.",
        icon: Pill,
        iconColor: "text-rose-500",
        route: "/ehr?tab=mar",
        badge: "Required",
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
        status: "live",
      },
      {
        title: "Outcome Tracking (OTS)",
        description: "Document progress on ISP goals and outcomes.",
        icon: ClipboardCheck,
        iconColor: "text-teal-500",
        route: "/ehr?tab=outcomes",
        status: "live",
      },
      {
        title: "Care Plans & E-Signature",
        description: "Capture client/guardian signatures on plans.",
        icon: FileSignature,
        iconColor: "text-purple-500",
        route: "/ehr?tab=care-plans",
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
        description: "Major/Unusual Incidents per OAC 5123-17-02 (24hr deadline).",
        icon: AlertTriangle,
        iconColor: "text-orange-500",
        route: "/incident-reporting",
        badge: "24hr Deadline",
        status: "live",
      },
      {
        title: "Plan of Correction (POC)",
        description: "Respond to citations with corrective action plans.",
        icon: PenLine,
        iconColor: "text-red-500",
        route: "/poc-helper",
        status: "live",
      },
      {
        title: "Site Visit / Audit Prep",
        description: "Pre-audit readiness checklist and document upload.",
        icon: ShieldCheck,
        iconColor: "text-cyan-500",
        route: "/site-prep",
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
        status: "live",
      },
      {
        title: "Nursing Notes & Assessments",
        description: "Skilled nursing visit documentation.",
        icon: HeartPulse,
        iconColor: "text-pink-500",
        route: "/ehr?tab=nursing",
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
        status: "live",
      },
      {
        title: "Training Matrix & Certifications",
        description: "Track DSP training, CPR, First Aid, MUI training.",
        icon: GraduationCap,
        iconColor: "text-green-500",
        route: "/training-matrix",
        status: "live",
      },
      {
        title: "Certifications Tracker",
        description: "Monitor expirations for staff credentials.",
        icon: CalendarCheck,
        iconColor: "text-yellow-600",
        route: "/certifications",
        status: "live",
      },
      {
        title: "HR Hub (PTO, Reviews, Org Chart)",
        description: "Performance reviews, time-off requests, disciplinary forms.",
        icon: Users,
        iconColor: "text-fuchsia-500",
        route: "/hr-hub",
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
        status: "live",
      },
      {
        title: "Expense / Receipt Submission",
        description: "AI-powered receipt scanning and reimbursement.",
        icon: Receipt,
        iconColor: "text-lime-500",
        route: "/expenses",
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
                    <CardContent className="pt-0">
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
