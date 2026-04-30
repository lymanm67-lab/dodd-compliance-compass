import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, Minus, User, Users, Building2, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

type TierKey = "starter" | "team" | "enterprise";

const TIERS: Array<{
  key: TierKey;
  name: string;
  tagline: string;
  icon: typeof User;
  gradient: string;
  badge?: string;
  cta: { label: string; to: string };
}> = [
  {
    key: "starter",
    name: "Starter",
    tagline: "Solo owner / single login",
    icon: User,
    gradient: "from-slate-500 to-slate-700",
    cta: { label: "Start Free", to: "/auth" },
  },
  {
    key: "team",
    name: "Team / Pro",
    tagline: "2–5 users with mixed roles",
    icon: Users,
    gradient: "from-blue-500 to-indigo-600",
    badge: "Most Popular",
    cta: { label: "Choose Team", to: "/pricing#plans" },
  },
  {
    key: "enterprise",
    name: "Enterprise",
    tagline: "6+ users, multi-site, BAA included",
    icon: Building2,
    gradient: "from-emerald-500 to-teal-600",
    cta: { label: "Talk to Sales", to: "/contact" },
  },
];

type Row = { feature: string; values: Record<TierKey, boolean | string> };

const ROWS: Row[] = [
  { feature: "User seats included", values: { starter: "1 owner", team: "Up to 5", enterprise: "Unlimited" } },
  { feature: "Additional seats", values: { starter: false, team: "$25 / seat", enterprise: "Volume pricing" } },
  { feature: "Role-based access (Owner, QA Lead, DSP, Admin)", values: { starter: false, team: true, enterprise: true } },
  { feature: "Per-user audit logs", values: { starter: false, team: true, enterprise: true } },
  { feature: "Multi-location / multi-agency", values: { starter: false, team: false, enterprise: true } },
  { feature: "Single Sign-On (SSO / SAML)", values: { starter: false, team: false, enterprise: true } },
  { feature: "Signed Business Associate Agreement (BAA)", values: { starter: "On request", team: "Included", enterprise: "Pre-negotiated" } },
  { feature: "SOC 2 Type II report access", values: { starter: false, team: false, enterprise: true } },
  { feature: "Dedicated onboarding & CSM", values: { starter: false, team: false, enterprise: true } },
  { feature: "County board / MCO partner portal", values: { starter: false, team: false, enterprise: true } },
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
      <div className="container px-4 max-w-6xl mx-auto">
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
            Pick the tier that matches how many people need access — and the role-based controls you need.
          </p>
        </motion.div>

        {/* Tier headers (mobile: stacked summary cards; desktop: table headers) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 mb-6">
          {TIERS.map((tier, i) => (
            <motion.div
              key={tier.key}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: i * 0.06 }}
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
                      <th key={t.key} className="text-center font-semibold p-3 sm:p-4 min-w-[120px]">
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
