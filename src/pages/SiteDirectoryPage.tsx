import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Search, Compass, Sparkles, GraduationCap, Shield, Users, BookOpen,
  Wrench, ClipboardList, Briefcase, FileText, BarChart3, UserCircle,
  Scale, Rocket, Target, ArrowRight, ChevronDown, HeartHandshake,
  Building2, Stethoscope, DollarSign, Megaphone,
} from "lucide-react";

type Item = { path: string; label: string; desc?: string };
type Group = {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  color: string;
  ring: string;
  items: Item[];
};

const GROUPS: Group[] = [
  {
    id: "start",
    title: "Start Here",
    subtitle: "New here? Pick your path.",
    icon: Sparkles, color: "text-primary", ring: "border-primary/30 hover:border-primary/60",
    items: [
      { path: "/", label: "Home" },
      { path: "/welcome", label: "Welcome / Onboarding" },
      { path: "/get-started", label: "Get Started" },
      { path: "/how-it-works", label: "How It Works" },
      { path: "/pathway", label: "Pathway" },
      { path: "/role", label: "Choose Your Role" },
      { path: "/walkthroughs", label: "Role Walkthroughs" },
      { path: "/demos", label: "Demos Hub" },
      { path: "/demo/day-in-the-life", label: "Day in the Life Demo" },
      { path: "/demo/hiring-lifecycle", label: "Hiring Lifecycle Demo" },
      { path: "/demo/how-to-use-focusos", label: "How to Use FocusOS" },
      { path: "/pricing", label: "Pricing" },
      { path: "/auth", label: "Sign In / Sign Up" },
    ],
  },
  {
    id: "command",
    title: "Command Center",
    subtitle: "Dashboards and executive view.",
    icon: BarChart3, color: "text-cyan-500", ring: "border-cyan-400/30 hover:border-cyan-400/60",
    items: [
      { path: "/dashboard", label: "Dashboard" },
      { path: "/command-center", label: "Command Center" },
      { path: "/executive-dashboard", label: "Executive Dashboard" },
      { path: "/agency-focus-mode", label: "Agency Focus Mode" },
      { path: "/workspace", label: "Workspace Hub" },
      { path: "/analytics", label: "Analytics" },
      { path: "/dsp-analytics", label: "DSP Analytics" },
      { path: "/report", label: "Weekly Report" },
      { path: "/weekly-report", label: "Weekly Report (Detail)" },
      { path: "/report-builder", label: "Report Builder" },
      { path: "/financial-reports", label: "Financial Reports" },
      { path: "/notifications", label: "Notifications" },
      { path: "/activity-log", label: "Activity Log" },
    ],
  },
  {
    id: "compliance",
    title: "Compliance & Audits",
    subtitle: "DODD, OAC, audits, POCs.",
    icon: Shield, color: "text-teal-500", ring: "border-teal-400/30 hover:border-teal-400/60",
    items: [
      { path: "/compliance", label: "Compliance Hub" },
      { path: "/compliance-dashboard", label: "Compliance Dashboard" },
      { path: "/compliance-report", label: "Compliance Report" },
      { path: "/compliance-pdf-report", label: "Compliance PDF Report" },
      { path: "/compliance-legal", label: "Compliance & Legal" },
      { path: "/snapshot", label: "Snapshot" },
      { path: "/mock-audit", label: "Mock Audit" },
      { path: "/site-prep", label: "Site Visit Prep" },
      { path: "/game-plan", label: "90-Day Game Plan" },
      { path: "/poc-helper", label: "POC Helper" },
      { path: "/poc-generator", label: "POC Generator" },
      { path: "/poc-builder", label: "POC Builder" },
      { path: "/plan-of-correction-template", label: "POC Template" },
      { path: "/ohio-dodd-audit-checklist", label: "Ohio DODD Audit Checklist" },
      { path: "/dodd-forms", label: "DODD Forms" },
      { path: "/dodd-resources", label: "DODD Resources" },
      { path: "/dodd-changes", label: "DODD Changes" },
      { path: "/ots-tracking", label: "OTS Tracking" },
      { path: "/odjfs-compliance", label: "ODJFS Compliance" },
      { path: "/odh-licensure", label: "ODH Licensure" },
      { path: "/security-compliance", label: "Security & Compliance" },
      { path: "/hipaa-acknowledgment", label: "HIPAA Acknowledgment" },
      { path: "/multi-state", label: "Multi-State Regulatory" },
      { path: "/indiana", label: "Indiana" },
    ],
  },
  {
    id: "operations",
    title: "Operations & Forms",
    subtitle: "Daily ops, forms, incidents.",
    icon: ClipboardList, color: "text-violet-500", ring: "border-violet-400/30 hover:border-violet-400/60",
    items: [
      { path: "/operations/forms", label: "Operations Forms Hub" },
      { path: "/operations/forms/log", label: "Operations Forms Log" },
      { path: "/forms-walkthrough", label: "Forms Walkthrough" },
      { path: "/logs", label: "Logs" },
      { path: "/decisions", label: "Decisions" },
      { path: "/documents", label: "Document Vault" },
      { path: "/incident-reporting", label: "Incident Reporting" },
      { path: "/incident-tracking", label: "Incident Tracking" },
      { path: "/mui-reporting", label: "MUI Reporting" },
      { path: "/scheduling", label: "Scheduling" },
      { path: "/calendar", label: "Calendar" },
      { path: "/route-optimization", label: "Route Optimization" },
      { path: "/offline-management", label: "Offline Management" },
      { path: "/bulk-import", label: "Bulk Import" },
      { path: "/evv", label: "EVV" },
      { path: "/ohio-evv-compliance", label: "Ohio EVV Compliance" },
    ],
  },
  {
    id: "clinical",
    title: "Clinical & Care",
    subtitle: "EHR, care plans, services.",
    icon: Stethoscope, color: "text-rose-500", ring: "border-rose-400/30 hover:border-rose-400/60",
    items: [
      { path: "/ehr", label: "EHR" },
      { path: "/care-plans", label: "Care Plans" },
      { path: "/oasis-clinical", label: "OASIS Clinical" },
      { path: "/dd-services", label: "DD Services" },
      { path: "/lifecourse", label: "LifeCourse Framework" },
      { path: "/waiver-levels", label: "Waiver Levels" },
      { path: "/waiver-comparison", label: "Waiver Comparison" },
      { path: "/provider-types", label: "Provider Types" },
      { path: "/billable-services", label: "Billable Services" },
      { path: "/ohio-home-health-compliance", label: "Ohio Home Health" },
      { path: "/ohio-idd-software", label: "Ohio I-D-D Software" },
    ],
  },
  {
    id: "billing",
    title: "Billing & Revenue",
    subtitle: "Billing, payroll, capital.",
    icon: DollarSign, color: "text-emerald-500", ring: "border-emerald-400/30 hover:border-emerald-400/60",
    items: [
      { path: "/billing", label: "Billing" },
      { path: "/nursing-billing", label: "Nursing Billing" },
      { path: "/ohio-dodd-billing-software", label: "Ohio DODD Billing" },
      { path: "/payroll-processing", label: "Payroll Processing" },
      { path: "/payroll-integrations", label: "Payroll Integrations" },
      { path: "/expenses", label: "Expenses" },
      { path: "/receipt-scanning", label: "Receipt Scanning" },
      { path: "/capital", label: "Capital Suite" },
      { path: "/mco-credentialing", label: "MCO Credentialing" },
      { path: "/admin/customer-billing", label: "Customer Billing (Admin)" },
    ],
  },
  {
    id: "hr",
    title: "HR & Workforce",
    subtitle: "Hiring, staff, credentials.",
    icon: Users, color: "text-amber-500", ring: "border-amber-400/30 hover:border-amber-400/60",
    items: [
      { path: "/hr-hub", label: "HR Hub" },
      { path: "/hr-lifecycle", label: "HR Lifecycle" },
      { path: "/staff-onboarding", label: "Staff Onboarding" },
      { path: "/onboarding-workflows", label: "Onboarding Workflows" },
      { path: "/applicant-sourcing", label: "Applicant Sourcing" },
      { path: "/staffing-tools", label: "Staffing Tools" },
      { path: "/staffing-tools/applicant-sourcing", label: "Applicant Sourcing (Tools)" },
      { path: "/staffing-intelligence", label: "Staffing Intelligence" },
      { path: "/employee-portal", label: "Employee Portal" },
      { path: "/employee-records", label: "Employee Records" },
      { path: "/pto-management", label: "PTO Management" },
      { path: "/performance-reviews", label: "Performance Reviews" },
      { path: "/benefits-admin", label: "Benefits Admin" },
      { path: "/org-chart", label: "Org Chart" },
      { path: "/team", label: "Team" },
      { path: "/teams", label: "Teams" },
      { path: "/our-team", label: "Our Team" },
      { path: "/dsp-wages-ohio", label: "DSP Wages (Ohio)" },
      { path: "/mvr-tracker", label: "MVR Tracker" },
      { path: "/certifications", label: "Certifications" },
      { path: "/verify", label: "Staff Verification" },
    ],
  },
  {
    id: "learn",
    title: "Learn & Train",
    subtitle: "Training, courses, videos.",
    icon: BookOpen, color: "text-sky-500", ring: "border-sky-400/30 hover:border-sky-400/60",
    items: [
      { path: "/learn", label: "Learn Hub" },
      { path: "/academy", label: "Academy" },
      { path: "/training", label: "Training" },
      { path: "/training-matrix", label: "Training Matrix" },
      { path: "/training-courses", label: "Training Courses" },
      { path: "/dodd-compliance-training", label: "DODD Compliance Training" },
      { path: "/dodd-training/portal", label: "DODD Training Portal" },
      { path: "/demo-training", label: "Demo Training" },
      { path: "/videos", label: "Videos" },
      { path: "/credentials", label: "Credentials" },
      { path: "/assessment", label: "Assessment" },
      { path: "/mindset", label: "Mindset" },
      { path: "/mindset/journal", label: "Mindset Journal" },
      { path: "/mindset/worksheet", label: "Mindset Worksheet" },
      { path: "/leader-clarity", label: "Leader Clarity" },
      { path: "/leadership", label: "Leadership" },
      { path: "/journal", label: "Journal" },
      { path: "/achievements", label: "Achievements" },
    ],
  },
  {
    id: "coaching",
    title: "Coaching & Community",
    subtitle: "Coaching, forums, networking.",
    icon: GraduationCap, color: "text-orange-500", ring: "border-orange-400/30 hover:border-orange-400/60",
    items: [
      { path: "/coach", label: "Coach Hub" },
      { path: "/coaching-portal", label: "Coaching Portal" },
      { path: "/coaching-manager", label: "Coaching Manager" },
      { path: "/group-coaching", label: "Group Coaching" },
      { path: "/coaching-success", label: "Coaching Success" },
      { path: "/consultation", label: "Consultation" },
      { path: "/consulting", label: "Consulting" },
      { path: "/consultant-dashboard", label: "Consultant Dashboard" },
      { path: "/community", label: "Community" },
      { path: "/community-forum", label: "Community Forum" },
      { path: "/netlink", label: "NetLink" },
      { path: "/live-polls", label: "Live Polls" },
      { path: "/webinar", label: "Webinar" },
      { path: "/webinar-next", label: "Next Webinar" },
    ],
  },
  {
    id: "growth",
    title: "Growth & Marketing",
    subtitle: "Leads, marketing, referrals.",
    icon: Megaphone, color: "text-pink-500", ring: "border-pink-400/30 hover:border-pink-400/60",
    items: [
      { path: "/marketplace", label: "Marketplace" },
      { path: "/client-acquisition", label: "Client Acquisition" },
      { path: "/outreach", label: "Outreach" },
      { path: "/email-marketing", label: "Email Marketing" },
      { path: "/marketing-agent", label: "Marketing Agent" },
      { path: "/content-agent", label: "Content Agent" },
      { path: "/referral-management", label: "Referral Management" },
      { path: "/referral-program", label: "Referral Program" },
      { path: "/affiliate", label: "Affiliate Program" },
      { path: "/county-board-portal", label: "County Board Portal" },
    ],
  },
  {
    id: "agency",
    title: "Agency Lifecycle",
    subtitle: "Start, sustain, scale, exit.",
    icon: Rocket, color: "text-indigo-500", ring: "border-indigo-400/30 hover:border-indigo-400/60",
    items: [
      { path: "/start-agency", label: "Starting Your Agency" },
      { path: "/sustaining-agency", label: "Sustaining Your Agency" },
      { path: "/scale", label: "Scale" },
      { path: "/scale-effect-blueprint", label: "Scale Effect Blueprint" },
      { path: "/succession-planning", label: "Succession Planning" },
      { path: "/legacy", label: "Legacy" },
      { path: "/first-30-days", label: "First 30 Days" },
      { path: "/first-client-roadmap", label: "First Client Roadmap" },
      { path: "/paperwork-playbook", label: "Paperwork Playbook" },
      { path: "/roadmap", label: "Platform Roadmap" },
      { path: "/idea-evaluator", label: "Idea Evaluator" },
      { path: "/saved-ideas", label: "Saved Ideas" },
      { path: "/evaluate", label: "Evaluate" },
      { path: "/projects", label: "Projects" },
    ],
  },
  {
    id: "tools",
    title: "Tools & Integrations",
    subtitle: "Utilities and connections.",
    icon: Wrench, color: "text-slate-500", ring: "border-slate-400/30 hover:border-slate-400/60",
    items: [
      { path: "/digital-labor", label: "Digital Labor" },
      { path: "/presentation-tools", label: "Presentation Tools" },
      { path: "/custom-slides", label: "Custom Slides" },
      { path: "/card-swap", label: "Card Swap" },
      { path: "/video-worker", label: "Video Worker" },
      { path: "/integrations", label: "Integrations" },
      { path: "/native-integrations", label: "Native Integrations" },
      { path: "/native-mobile", label: "Native Mobile" },
      { path: "/install", label: "Install App" },
      { path: "/app-store-readiness", label: "App Store Readiness" },
      { path: "/api-docs", label: "API Documentation" },
      { path: "/e-signatures", label: "E-Signatures" },
      { path: "/multi-location", label: "Multi-Location" },
      { path: "/white-label", label: "White Label" },
      { path: "/join-page-share", label: "Join Page Share" },
      { path: "/poll", label: "Polls" },
    ],
  },
  {
    id: "enterprise",
    title: "Enterprise & Trust",
    subtitle: "Security, trust, compliance.",
    icon: Building2, color: "text-blue-500", ring: "border-blue-400/30 hover:border-blue-400/60",
    items: [
      { path: "/trust", label: "Trust Center" },
      { path: "/security", label: "Security" },
      { path: "/security-documentation", label: "Security Documentation" },
      { path: "/ip-documentation", label: "IP Documentation" },
      { path: "/trademark-tracking", label: "Trademark Tracking" },
      { path: "/subprocessors", label: "Subprocessors" },
    ],
  },
  {
    id: "content",
    title: "Content & Resources",
    subtitle: "Blog, FAQ, resources.",
    icon: FileText, color: "text-fuchsia-500", ring: "border-fuchsia-400/30 hover:border-fuchsia-400/60",
    items: [
      { path: "/blog", label: "Blog" },
      { path: "/resources", label: "Resources" },
      { path: "/faq", label: "FAQ" },
      { path: "/case-study/sample", label: "Case Studies" },
      { path: "/results", label: "Results" },
      { path: "/changelog", label: "Changelog" },
      { path: "/user-guide", label: "User Guide" },
      { path: "/about", label: "About" },
      { path: "/ad-lander", label: "Ad Landing" },
      { path: "/dodd-compliance-software", label: "DODD Compliance Software" },
    ],
  },
  {
    id: "account",
    title: "Account",
    subtitle: "Profile, access, billing.",
    icon: UserCircle, color: "text-foreground", ring: "border-border hover:border-primary/50",
    items: [
      { path: "/profile", label: "Profile" },
      { path: "/my-access", label: "My Access" },
      { path: "/email-preferences", label: "Email Preferences" },
      { path: "/agency-auth", label: "Agency Auth" },
      { path: "/auth", label: "Sign In / Sign Up" },
      { path: "/subscription-success", label: "Subscription Success" },
      { path: "/prepay-success", label: "Prepay Success" },
      { path: "/unsubscribe", label: "Unsubscribe" },
      { path: "/founding25", label: "Founding 25" },
      { path: "/beta", label: "Beta Program" },
    ],
  },
  {
    id: "admin",
    title: "Admin",
    subtitle: "Operator tools.",
    icon: Briefcase, color: "text-primary", ring: "border-primary/40 hover:border-primary/70",
    items: [
      { path: "/admin", label: "Admin Dashboard" },
      { path: "/admin/auth", label: "Admin Sign In" },
      { path: "/admin/command-center", label: "Admin Command Center" },
      { path: "/admin/analytics", label: "Admin Analytics" },
      { path: "/admin/email-analytics", label: "Email Analytics" },
      { path: "/admin/coaching-email-log", label: "Coaching Email Log" },
      { path: "/admin/leads", label: "Leads" },
      { path: "/admin/funnel", label: "Funnel" },
      { path: "/admin/landing-pages", label: "Landing Pages" },
      { path: "/admin/ab-testing", label: "A/B Testing" },
      { path: "/admin/expansion", label: "Expansion" },
      { path: "/admin/financing", label: "Financing" },
      { path: "/admin/onboarding-guide", label: "Onboarding Guide" },
      { path: "/admin/role-config", label: "Role Config" },
      { path: "/admin/role-audit-log", label: "Role Audit Log" },
      { path: "/admin/dodd-training-inquiries", label: "DODD Training Inquiries" },
    ],
  },
  {
    id: "legal",
    title: "Legal",
    subtitle: "Policies and disclaimers.",
    icon: Scale, color: "text-muted-foreground", ring: "border-border hover:border-muted-foreground",
    items: [
      { path: "/privacy", label: "Privacy" },
      { path: "/terms", label: "Terms" },
      { path: "/cookies", label: "Cookies" },
      { path: "/legal", label: "Legal" },
      { path: "/disclaimer", label: "Disclaimer" },
    ],
  },
];

export default function SiteDirectoryPage() {
  const [q, setQ] = useState("");
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set(GROUPS.map((g) => g.id)));
  const toggle = (id: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const collapseAll = () => setCollapsed(new Set(GROUPS.map((g) => g.id)));
  const expandAll = () => setCollapsed(new Set());
  const query = q.toLowerCase().trim();

  const filteredGroups = useMemo(() => {
    if (!query) return GROUPS;
    return GROUPS
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (it) =>
            it.label.toLowerCase().includes(query) ||
            it.path.toLowerCase().includes(query) ||
            (it.desc?.toLowerCase().includes(query) ?? false) ||
            g.title.toLowerCase().includes(query),
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [query]);

  const totalItems = GROUPS.reduce((n, g) => n + g.items.length, 0);
  const shownItems = filteredGroups.reduce((n, g) => n + g.items.length, 0);

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Site Directory | FocusOS</title>
        <meta name="description" content="Searchable index of every page on FocusOS, grouped by what you want to do." />
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className="border-b bg-gradient-to-br from-primary/10 via-background to-background">
        <div className="container mx-auto px-4 py-10 max-w-6xl">
          <div className="flex items-start gap-4 mb-6">
            <div className="w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
              <Compass className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-bold">Site Directory</h1>
              <p className="text-muted-foreground mt-1">
                Every page, grouped by what you want to do. Search or jump straight in.
              </p>
            </div>
          </div>

          <div className="relative max-w-2xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              autoFocus
              placeholder="Search pages: billing, audit, hiring, EVV, POC..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="pl-10 h-12 text-base"
            />
            <p className="text-xs text-muted-foreground mt-2">
              {shownItems} of {totalItems} pages
              {query && ` matching "${q}"`}
            </p>
          </div>

          {!query && (
            <div className="mt-5 flex flex-wrap gap-2">
              {GROUPS.map((g) => (
                <a
                  key={g.id}
                  href={`#${g.id}`}
                  className="text-xs px-3 py-1.5 rounded-full border bg-card hover:bg-accent transition-colors flex items-center gap-1.5"
                >
                  <g.icon className={`w-3.5 h-3.5 ${g.color}`} />
                  {g.title}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 py-10 max-w-6xl space-y-8">
        {filteredGroups.length === 0 && (
          <Card>
            <CardContent className="py-16 text-center text-muted-foreground">
              No pages match "{q}". Try a shorter term.
            </CardContent>
          </Card>
        )}

        <div className="flex items-center justify-end gap-2 -mt-4">
          <button
            onClick={expandAll}
            className="text-xs px-3 py-1.5 rounded-md border bg-card hover:bg-accent transition-colors"
          >
            Expand all
          </button>
          <button
            onClick={collapseAll}
            className="text-xs px-3 py-1.5 rounded-md border bg-card hover:bg-accent transition-colors"
          >
            Collapse all
          </button>
        </div>

        {filteredGroups.map((g) => {
          const Icon = g.icon;
          const isCollapsed = collapsed.has(g.id) && !query;
          return (
            <section key={g.id} id={g.id} className="scroll-mt-20">
              <Card className={`overflow-hidden transition-colors ${g.ring}`}>
                <button
                  type="button"
                  onClick={() => toggle(g.id)}
                  aria-expanded={!isCollapsed}
                  aria-controls={`${g.id}-content`}
                  className="w-full text-left"
                >
                  <CardHeader className={`pb-3 bg-card/50 hover:bg-accent/40 transition-colors ${isCollapsed ? "" : "border-b"}`}>
                    <div className="flex items-center justify-between flex-wrap gap-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg bg-card border flex items-center justify-center ${g.color}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{g.title}</CardTitle>
                          <CardDescription className="text-xs">{g.subtitle}</CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{g.items.length}</Badge>
                        <ChevronDown
                          className={`w-5 h-5 text-muted-foreground transition-transform duration-200 ${isCollapsed ? "-rotate-90" : ""}`}
                        />
                      </div>
                    </div>
                  </CardHeader>
                </button>
                {!isCollapsed && (
                  <CardContent id={`${g.id}-content`} className="p-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
                      {g.items.map((it) => (
                        <Link
                          key={`${g.id}-${it.path}`}
                          to={it.path}
                          className="group flex items-center justify-between gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent transition-colors border border-transparent hover:border-border"
                        >
                          <div className="flex-1 min-w-0">
                            <div className="font-medium truncate">{it.label}</div>
                            <div className="text-[10px] text-muted-foreground font-mono truncate">
                              {it.path}
                            </div>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                        </Link>
                      ))}
                    </div>
                  </CardContent>
                )}
              </Card>
            </section>
          );
        })}

        <p className="text-center text-xs text-muted-foreground pt-4">
          Missing a page? Add it to <code className="font-mono">src/pages/SiteDirectoryPage.tsx</code>.
        </p>
      </div>
    </div>
  );
}
