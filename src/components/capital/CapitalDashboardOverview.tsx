import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  CreditCard, Shield, FileWarning, TrendingUp, Hospital, Clock, Calculator,
  Activity, Building2, Lock, Bot, ShieldAlert, Gauge, Landmark, Layers,
  Award, BarChart3, ClipboardCheck, ArrowRight, ChevronRight,
  Rocket, Target, LineChart, Wrench, Info
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useIsMobile } from "@/hooks/use-mobile";

interface Props {
  onNavigate: (tab: string) => void;
}

export function CapitalDashboardOverview({ onNavigate }: Props) {
  const { user } = useAuth();

  const { data: accountCount = 0 } = useQuery({
    queryKey: ["credit-accounts-count", user?.id],
    queryFn: async () => {
      if (!user?.id) return 0;
      const { count } = await supabase.from("credit_accounts").select("*", { count: "exact", head: true }).eq("user_id", user.id);
      return count || 0;
    },
    enabled: !!user?.id,
  });

  const { data: disputeCount = 0 } = useQuery({
    queryKey: ["disputes-count", user?.id],
    queryFn: async () => {
      if (!user?.id) return 0;
      const { count } = await supabase.from("credit_disputes").select("*", { count: "exact", head: true }).eq("user_id", user.id);
      return count || 0;
    },
    enabled: !!user?.id,
  });

  const { data: docCount = 0 } = useQuery({
    queryKey: ["docs-count", user?.id],
    queryFn: async () => {
      if (!user?.id) return 0;
      const { count } = await supabase.from("financial_documents").select("*", { count: "exact", head: true }).eq("user_id", user.id);
      return count || 0;
    },
    enabled: !!user?.id,
  });

  return (
    <TooltipProvider>
      <div className="space-y-8">
        {/* ═══════════ START HERE ═══════════ */}
        <section>
          <Card className="border-primary/30 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
            <CardContent className="relative pt-8 pb-8 px-6 md:px-8">
              <div className="flex flex-col md:flex-row md:items-center gap-6">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-primary/15 border border-primary/20 cursor-help">
                      <Rocket className="h-8 w-8 text-primary" />
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    <p className="max-w-xs">Your financial journey starts here. Follow the 4 steps below to build credit strength and funding readiness.</p>
                  </TooltipContent>
                </Tooltip>
                <div className="flex-1 space-y-2">
                  <Badge className="bg-primary/15 text-primary border-primary/25 text-[11px] uppercase tracking-wider">Start Here</Badge>
                  <h2 className="text-xl font-bold">Welcome to FocusOS Capital</h2>
                  <p className="text-sm text-muted-foreground max-w-xl">
                    Follow the 4-step journey below to strengthen your credit, build business funding readiness, and grow your agency financially. Start with Step 1 and work your way down.
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => onNavigate("coach")} variant="outline" size="sm" className="gap-1.5">
                    <Bot className="h-4 w-4" /> Ask AI Coach
                  </Button>
                  <Button onClick={() => onNavigate("credit")} size="sm" className="gap-1.5">
                    Begin Step 1 <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* ═══════════ STEP 1: Credit Foundation ═══════════ */}
        <JourneyStep
          step={1}
          title="Know Your Credit"
          subtitle="Upload reports, find errors, dispute inaccuracies"
          icon={Target}
          color="text-emerald-400"
          gradient="from-emerald-500/10 to-green-500/10"
          border="border-emerald-500/30"
          tooltip="Foundation of your financial journey. Understand your current credit position before building business credit."
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <ModuleCard id="credit" label="Credit Overview" icon={CreditCard} color="text-emerald-400" gradient="from-emerald-500/10 to-green-500/10" border="border-emerald-500/20" desc="Import & analyze credit reports from all three bureaus" stat={accountCount > 0 ? `${accountCount} accounts` : undefined} onNavigate={onNavigate} tooltip="Upload and review personal credit reports from Equifax, Experian, and TransUnion" />
            <ModuleCard id="metro2" label="Metro2 Scanner" icon={Shield} color="text-red-400" gradient="from-red-500/10 to-rose-500/10" border="border-red-500/20" desc="Detect Metro2 reporting inconsistencies & errors" onNavigate={onNavigate} tooltip="AI-powered analysis to find Metro2 compliance issues that may hurt your credit" />
            <ModuleCard id="disputes" label="Dispute Manager" icon={FileWarning} color="text-amber-400" gradient="from-amber-500/10 to-yellow-500/10" border="border-amber-500/20" desc="Generate eOSCAR-compatible dispute packages" stat={disputeCount > 0 ? `${disputeCount} active` : undefined} onNavigate={onNavigate} tooltip="Create professional dispute letters compatible with credit bureau systems" />
          </div>
        </JourneyStep>

        {/* ═══════════ STEP 2: Business Credit ═══════════ */}
        <JourneyStep
          step={2}
          title="Build Business Credit"
          subtitle="Establish tradelines, monitor bureaus, plan your funding path"
          icon={Building2}
          color="text-indigo-400"
          gradient="from-indigo-500/10 to-violet-500/10"
          border="border-indigo-500/30"
          tooltip="Once personal credit is strong, build your business credit profile separate from personal credit."
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ModuleCard id="biz-credit" label="Business Credit Roadmap" icon={Building2} color="text-teal-400" gradient="from-teal-500/10 to-cyan-500/10" border="border-teal-500/20" desc="Step-by-step guide to establish and grow business credit" onNavigate={onNavigate} tooltip="Your personalized roadmap to establish vendor tradelines and build business credit" />
            <ModuleCard id="paydex" label="PAYDEX & Bureau Scores" icon={Gauge} color="text-orange-400" gradient="from-orange-500/10 to-amber-500/10" border="border-orange-500/20" desc="Track PAYDEX, Experian Intelliscore & Equifax Business scores" onNavigate={onNavigate} tooltip="Monitor your PAYDEX score (0-100) from Dun & Bradstreet and other business bureaus" />
            <ModuleCard id="ibanknet" label="Banking Intelligence" icon={Landmark} color="text-indigo-400" gradient="from-indigo-500/10 to-blue-500/10" border="border-indigo-500/20" desc="Research banks by size, location & SBA lending activity" onNavigate={onNavigate} tooltip="Find banks that actively lend to DODD agencies in your region" />
            <ModuleCard id="capital-stack" label="Capital Stack Planner" icon={Layers} color="text-violet-400" gradient="from-violet-500/10 to-purple-500/10" border="border-violet-500/20" desc="Visual funding sequence from vendor credit to SBA loans" onNavigate={onNavigate} tooltip="Understand the sequence of funding sources from vendor credit to SBA loans" />
          </div>
        </JourneyStep>

        {/* ═══════════ STEP 3: Agency Cash Flow ═══════════ */}
        <JourneyStep
          step={3}
          title="Master Cash Flow"
          subtitle="Track payroll, Medicaid pipeline, bank health & debt coverage"
          icon={LineChart}
          color="text-cyan-400"
          gradient="from-cyan-500/10 to-teal-500/10"
          border="border-cyan-500/30"
          tooltip="DODD agencies face unique cash flow challenges with Medicaid reimbursement delays."
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <CompactModuleCard id="payroll" label="Payroll Runway" icon={Clock} color="text-orange-400" desc="Days of payroll coverage remaining" onNavigate={onNavigate} tooltip="Calculate how many days of payroll you can cover with current reserves" />
            <CompactModuleCard id="medicaid" label="Medicaid Pipeline" icon={Hospital} color="text-blue-400" desc="Track claims & receivable pipeline" onNavigate={onNavigate} tooltip="Monitor submitted, pending, approved, and denied Medicaid claims" />
            <CompactModuleCard id="funding" label="Funding Readiness" icon={TrendingUp} color="text-cyan-400" desc="0-100 funding readiness score" onNavigate={onNavigate} tooltip="See your overall readiness for business funding across all factors" />
            <CompactModuleCard id="dscr" label="DSCR Calculator" icon={Calculator} color="text-lime-400" desc="Debt Service Coverage Ratio analysis" onNavigate={onNavigate} tooltip="Calculate DSCR: Net Operating Income ÷ Total Debt Payments. Lenders want >1.25" />
            <CompactModuleCard id="bank-analyzer" label="Bank Health Analyzer" icon={BarChart3} color="text-emerald-400" desc="Analyze statements for Bank Health Score" onNavigate={onNavigate} tooltip="Upload bank statements to analyze deposit patterns, NSF occurrences, and stability" />
          </div>
        </JourneyStep>

        {/* ═══════════ STEP 4: Growth & Readiness ═══════════ */}
        <JourneyStep
          step={4}
          title="Grow & Get Funded"
          subtitle="Evaluate bankability, simulate scenarios, prepare loan packages"
          icon={Award}
          color="text-amber-400"
          gradient="from-amber-500/10 to-yellow-500/10"
          border="border-amber-500/30"
          tooltip="When you're credit-ready and cash flow is stable, prepare for actual funding applications."
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <CompactModuleCard id="bankability" label="Bankability Score" icon={Award} color="text-yellow-400" desc="0-100 lender attractiveness evaluation" onNavigate={onNavigate} tooltip="Combined score measuring how attractive your agency is to lenders (90-100 = highly bankable)" />
            <CompactModuleCard id="survival" label="Survival Index" icon={Activity} color="text-rose-400" desc="Predictive agency health score" onNavigate={onNavigate} tooltip="Predictive score based on cash flow, payroll coverage, and compliance readiness" />
            <CompactModuleCard id="risk-radar" label="Risk Radar" icon={ShieldAlert} color="text-red-400" desc="Monitor emerging financial risks" onNavigate={onNavigate} tooltip="Get alerts for payroll risk, receivable delays, and claim denial trends" />
            <CompactModuleCard id="simulator" label="Funding Simulator" icon={Calculator} color="text-violet-400" desc="Simulate factoring, loans & more" onNavigate={onNavigate} tooltip="Model the impact of receivable factoring, payroll financing, or working capital loans" />
            <CompactModuleCard id="loan-ready" label="Loan Readiness" icon={ClipboardCheck} color="text-cyan-400" desc="Track lender-required documents" onNavigate={onNavigate} tooltip="Checklist of documents lenders typically require: tax returns, P&L, bank statements, etc." />
          </div>
        </JourneyStep>

        {/* ═══════════ ALWAYS AVAILABLE TOOLS ═══════════ */}
        <section>
          <div className="flex items-center gap-2 mb-3">
            <Wrench className="h-4 w-4 text-muted-foreground" />
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Always Available</span>
            <Tooltip>
              <TooltipTrigger asChild>
                <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
              </TooltipTrigger>
              <TooltipContent>
                <p className="max-w-xs">These tools are available at any stage of your financial journey.</p>
              </TooltipContent>
            </Tooltip>
            <div className="flex-1 h-px bg-border/50" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <CompactModuleCard id="coach" label="AI Financial Coach" icon={Bot} color="text-pink-400" desc="AI-powered credit & financial guidance" onNavigate={onNavigate} tooltip="Ask questions about credit building, funding strategies, and DODD agency financial management" />
            <CompactModuleCard id="vault" label="Document Vault" icon={Lock} color="text-green-400" desc="Encrypted financial document storage" stat={docCount > 0 ? `${docCount} docs` : undefined} onNavigate={onNavigate} tooltip="Securely store credit reports, tax returns, bank statements, and compliance documents" />
            <CompactModuleCard id="compliance" label="AI Compliance Officer" icon={ShieldAlert} color="text-pink-500" desc="Predictive DODD audit risk assessment" onNavigate={onNavigate} tooltip="Get predictive alerts for DODD compliance risks that could affect funding eligibility" />
          </div>
        </section>
      </div>
    </TooltipProvider>
  );
}

/* ─── Journey Step Wrapper ─── */
function JourneyStep({
  step, title, subtitle, icon: Icon, color, gradient, border, children, tooltip,
}: {
  step: number; title: string; subtitle: string; icon: typeof Target;
  color: string; gradient: string; border: string; children: React.ReactNode; tooltip?: string;
}) {
  const isMobile = useIsMobile();
  return (
    <section className="relative">
      {/* Connecting line */}
      {step < 4 && (
        <div className="absolute left-[27px] top-[72px] bottom-[-32px] w-px bg-gradient-to-b from-border to-transparent hidden md:block" />
      )}

      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-start gap-4 mb-4 cursor-help">
            <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${gradient} border ${border}`}>
              <span className={`text-lg font-bold ${color}`}>{step}</span>
            </div>
            <div>
              <h3 className="font-semibold text-base flex items-center gap-2">
                {title}
                <Icon className={`h-4 w-4 ${color}`} />
              </h3>
              <p className="text-xs text-muted-foreground">{subtitle}</p>
            </div>
          </div>
        </TooltipTrigger>
        {tooltip && (
          <TooltipContent side="right" className="max-w-xs">
            <p>{tooltip}</p>
          </TooltipContent>
        )}
      </Tooltip>

      <div className="md:ml-[72px]">
        {children}
      </div>
    </section>
  );
}

/* ─── Full Module Card (for Step 1 & 2) ─── */
function ModuleCard({
  id, label, icon: Icon, color, gradient, border, desc, stat, onNavigate, tooltip,
}: {
  id: string; label: string; icon: typeof CreditCard; color: string;
  gradient: string; border: string; desc: string; stat?: string;
  onNavigate: (tab: string) => void; tooltip?: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Card
          className={`cursor-pointer ${border} bg-gradient-to-br ${gradient} transition-all hover:shadow-lg group hover:scale-[1.02]`}
          onClick={() => onNavigate(id)}
        >
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2">
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br ${gradient.replace('/10', '/20')}`}>
                  <Icon className={`h-4 w-4 ${color} group-hover:scale-110 transition-transform`} />
                </div>
                {label}
              </span>
              {stat && <Badge variant="secondary" className="text-[10px]">{stat}</Badge>}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground flex-1">{desc}</p>
            <ChevronRight className="h-4 w-4 text-muted-foreground/50 group-hover:text-foreground transition-colors shrink-0 ml-2" />
          </CardContent>
        </Card>
      </TooltipTrigger>
      {tooltip && (
        <TooltipContent className="max-w-xs">
          <p>{tooltip}</p>
        </TooltipContent>
      )}
    </Tooltip>
  );
}

/* ─── Compact Module Card (for Step 3, 4 & shared) ─── */
function CompactModuleCard({
  id, label, icon: Icon, color, desc, stat, onNavigate, tooltip,
}: {
  id: string; label: string; icon: typeof CreditCard; color: string;
  desc: string; stat?: string; onNavigate: (tab: string) => void; tooltip?: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Card
          className="cursor-pointer border-border/50 hover:border-border transition-all hover:shadow-md group hover:scale-[1.01]"
          onClick={() => onNavigate(id)}
        >
          <CardContent className="py-4 px-4 flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted/50">
              <Icon className={`h-4 w-4 ${color} group-hover:scale-110 transition-transform`} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium truncate">{label}</p>
                {stat && <Badge variant="secondary" className="text-[10px] shrink-0">{stat}</Badge>}
              </div>
              <p className="text-[11px] text-muted-foreground truncate">{desc}</p>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-foreground transition-colors shrink-0" />
          </CardContent>
        </Card>
      </TooltipTrigger>
      {tooltip && (
        <TooltipContent className="max-w-xs">
          <p>{tooltip}</p>
        </TooltipContent>
      )}
    </Tooltip>
  );
}
