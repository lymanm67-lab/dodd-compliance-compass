import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Check, Sparkles, Clock, CalendarDays, GraduationCap } from "lucide-react";
import { motion } from "framer-motion";

type OnboardingKey = "express" | "intensive";

const ONBOARDING: Record<OnboardingKey, { label: string; price: number; icon: typeof Clock; blurb: string }> = {
  express: { label: "3-Hour Express", price: 500, icon: Clock, blurb: "Guided kickoff call + account setup" },
  intensive: { label: "3-Day Intensive", price: 2500, icon: CalendarDays, blurb: "White-glove implementation across your team" },
};

interface Row {
  name: string;
  quarterly: number;
  originalQuarterly?: number;
  coachingMonthly: number;
  coachingTier: string;
  clients: string;
  popular?: boolean;
  freeIntensiveOnboarding?: boolean;
}

const ROWS: Row[] = [
  { name: "Starter", quarterly: 327, coachingMonthly: 780, coachingTier: "Essentials", clients: "<5 clients" },
  { name: "Growth", quarterly: 627, coachingMonthly: 1040, coachingTier: "Growth", clients: "5–15 clients" },
  { name: "Professional", quarterly: 1047, coachingMonthly: 1300, coachingTier: "Professional", clients: "15–50 clients", popular: true },
  { name: "Agency", quarterly: 1467, originalQuarterly: 1500, coachingMonthly: 1950, coachingTier: "Agency+", clients: "50–100 clients", freeIntensiveOnboarding: true },
  { name: "Enterprise", quarterly: 2517, coachingMonthly: 1950, coachingTier: "Agency+", clients: "100+ clients", freeIntensiveOnboarding: true },
];

const fmt = (n: number) => `$${n.toLocaleString()}`;

export function BundleComparison() {
  const [onboarding, setOnboarding] = useState<OnboardingKey>("intensive");
  const ob = ONBOARDING[onboarding];

  return (
    <section className="py-12 bg-gradient-to-b from-background to-muted/30">
      <div className="container px-4 max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <Badge variant="secondary" className="mb-3 bg-primary/10 text-primary border-primary/20">
            <Sparkles className="h-3 w-3 mr-1" />
            Bundle & Save
          </Badge>
          <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-2">
            App alone vs App + Year of Coaching
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Compare a year of FocusOS by itself against the full bundle — app + 12 months of 1:1 coaching + onboarding.
          </p>
        </div>

        {/* Onboarding toggle */}
        <div className="flex justify-center mb-8">
          <ToggleGroup
            type="single"
            value={onboarding}
            onValueChange={(v) => v && setOnboarding(v as OnboardingKey)}
            className="bg-card border border-border rounded-lg p-1"
          >
            {(Object.keys(ONBOARDING) as OnboardingKey[]).map((k) => {
              const Icon = ONBOARDING[k].icon;
              return (
                <ToggleGroupItem key={k} value={k} className="px-4 py-2 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground">
                  <Icon className="h-4 w-4 mr-2" />
                  {ONBOARDING[k].label}
                  <span className="ml-2 text-xs opacity-80">{fmt(ONBOARDING[k].price)}</span>
                </ToggleGroupItem>
              );
            })}
          </ToggleGroup>
        </div>
        <p className="text-center text-xs text-muted-foreground mb-8">{ob.blurb} — one-time</p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {ROWS.map((row, i) => {
            const annualApp = row.quarterly * 4;
            const annualCoaching = row.coachingMonthly * 12;
            const intensiveFree = onboarding === "intensive" && row.freeIntensiveOnboarding;
            const onboardingCost = intensiveFree ? 0 : ob.price;
            const bundleTotal = annualApp + annualCoaching + onboardingCost;
            const savings = Math.round(row.coachingMonthly * 12 * 0.1) + (intensiveFree ? ob.price : 0);
            return (
              <motion.div
                key={row.name}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className={`h-full ${row.popular ? "border-primary shadow-lg ring-1 ring-primary/30" : "border-border"}`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg font-display">{row.name}</CardTitle>
                      {row.popular && (
                        <Badge className="bg-primary text-primary-foreground text-[10px]">Most Popular</Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">{row.clients}</p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* App alone */}
                    <div className="rounded-lg border border-border p-3 bg-muted/30">
                      <div className="text-xs uppercase tracking-wide text-muted-foreground mb-1">App alone</div>
                      <div className="flex items-baseline gap-2">
                        {row.originalQuarterly && (
                          <span className="text-sm text-muted-foreground line-through">{fmt(row.originalQuarterly)}</span>
                        )}
                        <span className="text-2xl font-bold text-foreground">{fmt(row.quarterly)}</span>
                        <span className="text-xs text-muted-foreground">/qtr</span>
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">{fmt(annualApp)} / year</div>
                    </div>

                    {/* App + coaching */}
                    <div className={`rounded-lg p-3 ${row.popular ? "bg-primary/10 border border-primary/40" : "bg-accent/10 border border-accent/30"}`}>
                      <div className="text-xs uppercase tracking-wide text-primary mb-1 flex items-center gap-1">
                        <GraduationCap className="h-3 w-3" />
                        App + {row.coachingTier} Coaching (1 yr)
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-foreground">{fmt(bundleTotal)}</span>
                        <span className="text-xs text-muted-foreground">/year all-in</span>
                      </div>
                      <ul className="text-xs text-foreground/80 mt-2 space-y-1">
                        <li className="flex gap-1.5"><Check className="h-3 w-3 text-primary mt-0.5 shrink-0" /> {fmt(annualApp)} app subscription</li>
                        <li className="flex gap-1.5"><Check className="h-3 w-3 text-primary mt-0.5 shrink-0" /> {fmt(annualCoaching)} coaching (12 × {fmt(row.coachingMonthly)})</li>
                        <li className="flex gap-1.5"><Check className="h-3 w-3 text-primary mt-0.5 shrink-0" /> {intensiveFree ? (<span><span className="line-through text-muted-foreground mr-1">{fmt(ob.price)}</span><span className="font-semibold text-emerald-600 dark:text-emerald-400">FREE</span> {ob.label} onboarding</span>) : (<>{fmt(ob.price)} {ob.label} onboarding</>)}</li>
                      </ul>
                      <div className="mt-2 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                        Bundle credit: ~{fmt(savings)} vs buying separately
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          Quarterly app billing · Coaching billed monthly (6-mo minimum) · Onboarding one-time.
          {" "}3-Day Intensive onboarding is <span className="font-semibold text-emerald-600 dark:text-emerald-400">included free</span> on Agency &amp; Enterprise.
        </p>
      </div>
    </section>
  );
}
