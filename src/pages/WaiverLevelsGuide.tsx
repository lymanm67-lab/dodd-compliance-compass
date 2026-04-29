import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SEOHead } from "@/components/SEOHead";
import {
  Shield,
  Sparkles,
  Compass,
  DollarSign,
  Users,
  CheckCircle2,
  ArrowRight,
  Info,
  ChevronDown,
} from "lucide-react";

const WAIVERS = [
  {
    id: "level-one",
    name: "Level 1 Waiver",
    tagline: "Entry-level supports for individuals living at home",
    icon: Shield,
    color: "emerald",
    annualCap: "$5,000 – $8,000 (most services)",
    bestFor:
      "Individuals with low-to-moderate support needs who live with family or independently and need limited paid help.",
    services: [
      "Homemaker / Personal Care (limited hours)",
      "Respite Care",
      "Adult Day Support",
      "Vocational Habilitation",
      "Supported Employment – Community / Enclave",
      "Transportation (non-medical)",
      "Environmental Accessibility Adaptations",
      "Specialized Medical Equipment & Supplies",
      "Informal Respite",
    ],
    eligibility: [
      "Determined eligible for DD services by the County Board",
      "Low-to-moderate Ohio Developmental Disabilities Profile (ODDP) score",
      "Lives in own/family home — NOT a licensed setting",
    ],
    notes:
      "Lowest-cost waiver. Typically the first waiver assigned. Cannot fund 24-hour residential staffing.",
  },
  {
    id: "io",
    name: "IO Waiver (Individual Options)",
    tagline: "The flagship waiver — flexible supports across all settings",
    icon: Sparkles,
    color: "violet",
    annualCap: "No fixed dollar cap (cost-based on assessed need)",
    bestFor:
      "Individuals with moderate-to-high support needs, including those in licensed homes, who need significant daily staffing.",
    services: [
      "Homemaker / Personal Care (24/7 if needed)",
      "Shared Living",
      "Respite (formal & informal)",
      "Adult Day Support / Vocational Hab / Supported Employment",
      "Nursing Services (RN/LPN delegated)",
      "Transportation (medical & non-medical)",
      "Remote Supports & Assistive Technology",
      "Environmental Accessibility Adaptations",
      "Specialized Medical Equipment",
      "Behavioral Supports",
    ],
    eligibility: [
      "DD eligible through the County Board",
      "ODDP score supports the level of need requested",
      "Available across all residential settings (home, family home, ICF transition, licensed)",
    ],
    notes:
      "Most common waiver for agency-served individuals. Funds 24-hour residential staffing. Used in most provider sites.",
  },
  {
    id: "self",
    name: "SELF Waiver (Self-Empowered Life Funding)",
    tagline: "Participant-directed waiver with budget control",
    icon: Compass,
    color: "amber",
    annualCap:
      "Adults: ~$40,000 / yr • Children (under 21): ~$25,000 / yr",
    bestFor:
      "Individuals & families who want to direct their own services, hire their own staff, and manage a budget.",
    services: [
      "Participant-Directed Goods & Services",
      "Personal Care / Homemaker",
      "Respite",
      "Adult Day Support / Voc Hab",
      "Supported Employment",
      "Transportation (non-medical)",
      "Remote Supports",
      "Clinical / Therapeutic Services",
      "Functional Behavioral Assessments",
    ],
    eligibility: [
      "DD eligible through the County Board",
      "Individual or family willing/able to act as Employer of Record (or use a Financial Management Service)",
      "Lives in own/family home — NOT in a licensed residential setting",
    ],
    notes:
      "Self-directed model. Family/individual hires & schedules staff. Capped budget — not for high-acuity 24-hour needs.",
  },
];

const COMPARE_ROWS = [
  { label: "Annual Cost Cap", key: "cap" },
  { label: "Licensed Setting OK?", key: "licensed" },
  { label: "24-Hour Staffing?", key: "twentyFour" },
  { label: "Self-Directed?", key: "self" },
  { label: "Typical Use", key: "use" },
];

const COMPARE: Record<string, Record<string, string>> = {
  cap: {
    "Level 1": "$5K–$8K",
    IO: "Cost-based (no cap)",
    SELF: "$25K–$40K",
  },
  licensed: { "Level 1": "❌ No", IO: "✅ Yes", SELF: "❌ No" },
  twentyFour: { "Level 1": "❌ No", IO: "✅ Yes", SELF: "⚠️ Limited" },
  self: { "Level 1": "❌ No", IO: "❌ No", SELF: "✅ Yes" },
  use: {
    "Level 1": "Light support at home",
    IO: "Agency / 24-hr care",
    SELF: "Family-managed",
  },
};

export default function WaiverLevelsGuide() {
  const [compareOpen, setCompareOpen] = useState(true);

  return (
    <>
      <SEOHead
        title="Ohio DODD Waiver Levels Guide — Level 1, IO & SELF Waivers"
        description="Compare Ohio DODD waivers: Level 1, Individual Options (IO), and SELF. Eligibility, services, annual caps, and which waiver fits each individual."
      />

      <div className="py-8 px-4">
        <div className="container mx-auto max-w-6xl space-y-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="text-center sm:text-left"
          >
            <Badge className="mb-3 bg-rose-500/10 text-rose-600 border-rose-500/20">
              DODD Reference Guide
            </Badge>
            <h1 className="text-2xl sm:text-4xl font-display font-bold text-foreground">
              Ohio DODD Waiver Levels — Guide for Clients
            </h1>
            <p className="mt-2 text-muted-foreground max-w-3xl">
              A plain-English walkthrough of Ohio's three DD waivers: Level 1, Individual Options (IO),
              and SELF. Use this to explain options to families and pick the right fit.
            </p>
          </motion.div>

          {/* Quick comparison table */}
          <Card className="border-border/60">
            <button
              type="button"
              onClick={() => setCompareOpen((o) => !o)}
              className="w-full text-left"
              aria-expanded={compareOpen}
              aria-controls="waiver-quick-comparison"
            >
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Info className="h-4 w-4 text-sky-500" />
                  Quick Comparison
                </CardTitle>
                <motion.div
                  animate={{ rotate: compareOpen ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ChevronDown className="h-5 w-5 text-muted-foreground" />
                </motion.div>
              </CardHeader>
            </button>
            <AnimatePresence initial={false}>
              {compareOpen && (
                <motion.div
                  id="waiver-quick-comparison"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  <CardContent>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-border">
                            <th className="text-left py-2 pr-4 font-medium text-muted-foreground">Feature</th>
                            <th className="text-left py-2 px-4 font-medium text-emerald-600">Level 1</th>
                            <th className="text-left py-2 px-4 font-medium text-violet-600">IO</th>
                            <th className="text-left py-2 px-4 font-medium text-amber-600">SELF</th>
                          </tr>
                        </thead>
                        <tbody>
                          {COMPARE_ROWS.map((row) => (
                            <tr key={row.key} className="border-b border-border/40">
                              <td className="py-2 pr-4 font-medium">{row.label}</td>
                              <td className="py-2 px-4">{COMPARE[row.key]["Level 1"]}</td>
                              <td className="py-2 px-4">{COMPARE[row.key]["IO"]}</td>
                              <td className="py-2 px-4">{COMPARE[row.key]["SELF"]}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>

          {/* Detailed waiver cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {WAIVERS.map((w, i) => {
              const Icon = w.icon;
              return (
                <motion.div
                  key={w.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.08, duration: 0.35 }}
                >
                  <Card
                    className={`border-${w.color}-500/30 bg-gradient-to-br from-${w.color}-500/5 to-transparent h-full`}
                  >
                    <CardHeader>
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-lg bg-${w.color}-500/10`}>
                          <Icon className={`h-6 w-6 text-${w.color}-500`} />
                        </div>
                        <div className="flex-1">
                          <CardTitle className="text-lg">{w.name}</CardTitle>
                          <p className="text-xs text-muted-foreground mt-1">{w.tagline}</p>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4 text-sm">
                      <div>
                        <div className="flex items-center gap-1.5 font-semibold text-foreground mb-1">
                          <DollarSign className={`h-3.5 w-3.5 text-${w.color}-500`} />
                          Annual Funding
                        </div>
                        <p className="text-muted-foreground">{w.annualCap}</p>
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5 font-semibold text-foreground mb-1">
                          <Users className={`h-3.5 w-3.5 text-${w.color}-500`} />
                          Best Fit For
                        </div>
                        <p className="text-muted-foreground">{w.bestFor}</p>
                      </div>

                      <div>
                        <div className="font-semibold text-foreground mb-1.5">Eligibility</div>
                        <ul className="space-y-1">
                          {w.eligibility.map((e) => (
                            <li key={e} className="flex items-start gap-1.5 text-muted-foreground">
                              <CheckCircle2 className={`h-3.5 w-3.5 mt-0.5 text-${w.color}-500 flex-shrink-0`} />
                              <span>{e}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <div className="font-semibold text-foreground mb-1.5">Covered Services</div>
                        <ul className="space-y-0.5">
                          {w.services.map((s) => (
                            <li key={s} className="text-muted-foreground text-xs">
                              • {s}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className={`p-2.5 rounded-md bg-${w.color}-500/10 border border-${w.color}-500/20`}>
                        <p className="text-xs text-foreground"><strong>Note:</strong> {w.notes}</p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          {/* Footer CTA */}
          <Card className="border-border/60 bg-muted/30">
            <CardContent className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold text-foreground">Need to look up specific service codes or rules?</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Use the Ask DODD search for instant answers from the Ohio Administrative Code.
                </p>
              </div>
              <Button asChild>
                <Link to="/compliance">
                  Ask DODD <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
