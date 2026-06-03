import { useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import {
  Building2, ShieldCheck, BookOpen, ClipboardCheck, Users, Sparkles,
  CheckCircle2, ArrowRight,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { AspiringLeadForm } from "@/components/pausePrep/AspiringLeadForm";
import { PauseCountdown } from "@/components/pausePrep/PauseCountdown";
import { usePausePrepConfig } from "@/hooks/usePausePrepConfig";
import { PAUSE_PREP_PHASES } from "@/config/pausePrep";

const PHASE_ICONS = {
  foundation: Building2,
  mastery: BookOpen,
  ready: ClipboardCheck,
} as const;

export default function DoddPausePrepPage() {
  const [params] = useSearchParams();
  const refUserId = params.get("ref");
  const utmSource = params.get("utm_source");
  const utmCampaign = params.get("utm_campaign");
  const { config } = usePausePrepConfig();

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 via-white to-white text-slate-900 [&_h1]:text-slate-900 [&_h2]:text-slate-900 [&_h3]:text-slate-900 [&_p]:text-slate-700 [&_li]:text-slate-800">
      <Helmet>
        <title>DODD Pause Prep — Get Application-Ready in 6 Months | FocusOS™</title>
        <meta
          name="description"
          content="Ohio DODD paused new provider applications. Use FocusOS Pause Prep — a free 6-month roadmap covering LLC setup, OAC compliance, MUI training, and DODD application readiness."
        />
        <link rel="canonical" href="https://focusosapp.com/dodd-pause-prep" />
      </Helmet>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 pt-10 pb-12 md:pt-16 md:pb-20">
        <div className="grid lg:grid-cols-2 gap-10 items-start">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-100 text-amber-900 text-xs font-semibold mb-4">
              <Sparkles className="h-3.5 w-3.5" /> DODD New Provider Pause — Active
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground mb-4">
              Don't wait the 6 months.{" "}
              <span className="text-amber-600">Be ready on Day 1.</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-6 max-w-xl">
              DODD has paused new provider applications. Aspiring Ohio HCBS providers can use this time to form their business, master OAC 5123 rules, and arrive at reopening with a complete application package.
            </p>
            <ul className="space-y-2 mb-6">
              {[
                "Step-by-step 6-month roadmap built around OAC requirements",
                "Free during the pause — no credit card",
                "Built by Ohio DODD providers, for Ohio DODD providers",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2 text-foreground">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>
            <Card className="shadow-xl border-amber-200/60">
              <CardContent className="p-6 md:p-8">
                {config && (
                  <div className="mb-6">
                    <PauseCountdown liftDate={config.pause_lift_date} />
                  </div>
                )}
                <h2 className="text-xl font-bold mb-4">Start Your Prep Track</h2>
                <AspiringLeadForm
                  refUserId={refUserId}
                  utmSource={utmSource}
                  utmCampaign={utmCampaign}
                />
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* 3 Phases */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-3">Your 6-Month Roadmap</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Three phases. Every task maps directly to a DODD application or OAC requirement.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {PAUSE_PREP_PHASES.map((phase, idx) => {
              const Icon = PHASE_ICONS[phase.key];
              return (
                <motion.div
                  key={phase.key}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <Card className="h-full border-amber-100">
                    <CardContent className="p-6">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center mb-4">
                        <Icon className="h-6 w-6 text-white" />
                      </div>
                      <div className="text-xs font-semibold text-amber-700 mb-1">{phase.months}</div>
                      <h3 className="text-xl font-bold mb-2">{phase.label}</h3>
                      <p className="text-sm text-muted-foreground mb-4">{phase.description}</p>
                      <ul className="space-y-2">
                        {phase.tasks.map((t) => (
                          <li key={t.key} className="flex items-start gap-2 text-sm">
                            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span className="text-foreground">{t.title}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why FocusOS */}
      <section className="py-16">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <Users className="h-10 w-10 text-amber-600 mx-auto mb-4" />
          <h2 className="text-3xl font-bold mb-3">Why prep with FocusOS™</h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            We've helped hundreds of Ohio providers pass OAC site visits, build compliant P&P binders, and stay audit-ready. The same tools current providers use are unlocked for you during the pause.
          </p>
          <div className="grid sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
            {[
              { icon: ShieldCheck, label: "Mock Audit System", desc: "Test yourself against 20+ OAC categories" },
              { icon: BookOpen, label: "Paperwork Playbook", desc: "All required policies & procedures" },
              { icon: ClipboardCheck, label: "Site Visit Prep", desc: "Walk through a real DODD review" },
            ].map(({ icon: Icon, label, desc }) => (
              <div key={label} className="p-4 rounded-xl bg-amber-50/50 border border-amber-100">
                <Icon className="h-6 w-6 text-amber-700 mx-auto mb-2" />
                <div className="font-semibold text-sm text-slate-900">{label}</div>
                <div className="text-xs text-muted-foreground">{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="pb-20 px-4">
        <div className="max-w-2xl mx-auto">
          <Card className="border-amber-300 bg-gradient-to-br from-amber-50 to-orange-50">
            <CardContent className="p-8 text-center">
              <h3 className="text-2xl font-bold mb-2">Don't lose 6 months.</h3>
              <p className="text-muted-foreground mb-6">
                Walk into Day 1 of DODD reopening with a complete application, trained staff, and policies in place.
              </p>
              <AspiringLeadForm
                refUserId={refUserId}
                utmSource={utmSource}
                utmCampaign={utmCampaign}
                ctaLabel="Get Started — Free"
              />
              <div className="mt-4 text-xs text-muted-foreground flex items-center justify-center gap-1">
                Takes 30 seconds <ArrowRight className="h-3 w-3" />
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
