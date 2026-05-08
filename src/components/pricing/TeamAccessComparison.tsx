import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, Minus, User, Users, Building2, ArrowRight, Zap, Star, Rocket } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

type TierKey = "starter" | "growth" | "professional" | "agency" | "enterprise";

const TIERS: Array<{
  key: TierKey;
  name: string;
  tagline: string;
  seats: string;
  icon: typeof User;
  gradient: string;
  badge?: string;
  cta: { label: string; to: string };
}> = [
  {
    key: "starter",
    name: "Starter",
    tagline: "Solo provider (<5 clients)",
    seats: "1 user",
    icon: Zap,
    gradient: "from-slate-500 to-slate-700",
    cta: { label: "Start Trial", to: "/pricing#pricing-cards" },
  },
  {
    key: "growth",
    name: "Growth",
    tagline: "Small agency (5–15 clients)",
    seats: "1 user",
    icon: Star,
    gradient: "from-amber-500 to-orange-600",
    cta: { label: "Start Trial", to: "/pricing#pricing-cards" },
  },
  {
    key: "professional",
    name: "Professional",
    tagline: "Mid-size agency (15–50 clients)",
    seats: "3 users included",
    icon: Rocket,
    gradient: "from-blue-500 to-indigo-600",
    badge: "Most Popular",
    cta: { label: "Start Trial", to: "/pricing#pricing-cards" },
  },
  {
    key: "agency",
    name: "Agency",
    tagline: "Large agency (50–100 clients)",
    seats: "5 users included",
    icon: Users,
    gradient: "from-cyan-500 to-blue-600",
    cta: { label: "Start Trial", to: "/pricing#pricing-cards" },
  },
  {
    key: "enterprise",
    name: "Enterprise",
    tagline: "Multi-location (100+ clients)",
    seats: "Unlimited users",
    icon: Building2,
    gradient: "from-emerald-500 to-teal-600",
    cta: { label: "Talk to Sales", to: "/contact" },
  },
];

type Row = { feature: string; values: Record<TierKey, boolean | string> };

const ROWS: Row[] = [
  {
    feature: "User seats included",
    values: {
      starter: "1 user",
      growth: "1 user",
      professional: "3 users",
      agency: "5 users",
      enterprise: "Unlimited",
    },
  },
  {
    feature: "Additional seats",
    values: {
      starter: "$25 / seat / mo",
      growth: "$25 / seat / mo",
      professional: "$25 / seat / mo",
      agency: "$25 / seat / mo",
      enterprise: "Volume pricing",
    },
  },
  {
    feature: "Role-based access (Owner, QA Lead, DSP, Admin)",
    values: { starter: false, growth: true, professional: true, agency: true, enterprise: true },
  },
  {
    feature: "Per-user audit logs",
    values: { starter: false, growth: false, professional: true, agency: true, enterprise: true },
  },
  {
    feature: "Multi-location / multi-agency",
    values: { starter: false, growth: false, professional: false, agency: false, enterprise: true },
  },
  {
    feature: "Single Sign-On (SSO / SAML)",
    values: { starter: false, growth: false, professional: false, agency: false, enterprise: true },
  },
  {
    feature: "Signed Business Associate Agreement (BAA)",
    values: {
      starter: "On request",
      growth: "On request",
      professional: "Included",
      agency: "Included",
      enterprise: "Pre-negotiated",
    },
  },
  {
    feature: "SOC 2 Type II report access",
    values: { starter: false, growth: false, professional: false, agency: true, enterprise: true },
  },
  {
    feature: "Dedicated onboarding & CSM",
    values: { starter: false, growth: false, professional: false, agency: false, enterprise: true },
  },
  {
    feature: "County board / MCO partner portal",
    values: { starter: false, growth: false, professional: true, agency: true, enterprise: true },
  },
];

function Cell({ value }: { value: boolean | string }) {
  if (value === true) {
    return (
      <div className="flex justify-center">
        <Check className="h-4 w-4 text-emerald-600" aria-label="Included" />
      </div>
    );
  }
  if (value === false) {
    return (
      <div className="flex justify-center">
        <Minus className="h-4 w-4 text-muted-foreground/50" aria-label="Not included" />
      </div>
    );
  }
  return <span className="text-xs sm:text-sm font-medium text-foreground">{value}</span>;
}

export function TeamAccessComparison() {
  return (
    <section id="team-access" className="py-12 bg-gradient-to-b from-background to-muted/30">
      <div className="container px-4 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="text-center mb-8"
        >
          <Badge variant="outline" className="mb-3 border-blue-300 text-blue-700">
            <Users className="h-3 w-3 mr-1" />
            Team Access
          </Badge>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
            Which tier fits your team?
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground mt-2 max-w-2xl mx-auto">
            FocusOS scales from a single owner to multi-location enterprise agencies.
            Pick the tier that matches how many users need access — additional seats are{" "}
            <strong>$25/seat/month</strong> on any tier.
          </p>
        </motion.div>

        {/* Tier headers (mobile: stacked summary cards; desktop: 5-column row) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 mb-6">
          {TIERS.map((tier, i) => (
            <motion.div
              key={tier.key}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: i * 0.05 }}
            >
              <Card className={`h-full ${tier.badge ? "ring-2 ring-blue-500/40 shadow-md" : ""}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className={`rounded-lg bg-gradient-to-br ${tier.gradient} p-2 shadow-sm`}>
                      <tier.icon className="h-5 w-5 text-white" />
                    </div>
                    {tier.badge && (
                      <Badge className="bg-blue-600 hover:bg-blue-600 text-white text-[10px]">
                        {tier.badge}
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-lg mt-2">{tier.name}</CardTitle>
                  <CardDescription className="text-xs">{tier.tagline}</CardDescription>
                  <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-semibold w-fit">
                    <Users className="h-3 w-3" />
                    {tier.seats}
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <Button asChild size="sm" variant={tier.badge ? "default" : "outline"} className="w-full">
                    <Link to={tier.cta.to}>
                      {tier.cta.label}
                      <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Comparison table */}
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/40">
                    <th className="text-left font-semibold p-3 sm:p-4 min-w-[200px]">Feature</th>
                    {TIERS.map((t) => (
                      <th key={t.key} className="text-center font-semibold p-3 sm:p-4 min-w-[110px]">
                        {t.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ROWS.map((row, i) => (
                    <tr key={row.feature} className={i % 2 === 0 ? "bg-background" : "bg-muted/20"}>
                      <td className="p-3 sm:p-4 text-foreground">{row.feature}</td>
                      {TIERS.map((t) => (
                        <td key={t.key} className="p-3 sm:p-4 text-center">
                          <Cell value={row.values[t.key]} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <p className="text-xs text-muted-foreground text-center mt-4">
          Not sure which tier you need? <Link to="/contact" className="underline hover:text-foreground">Talk to our team</Link> — we&apos;ll match you to the right plan based on team size, locations, and BAA requirements.
        </p>
      </div>
    </section>
  );
}
