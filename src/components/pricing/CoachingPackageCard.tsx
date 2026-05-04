import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import {
  Users,
  CheckCircle2,
  Calendar,
  ShieldCheck,
  TrendingUp,
  ArrowRight,
  Headphones,
} from "lucide-react";

const whyItMatters = [
  {
    icon: ShieldCheck,
    title: "Survives your first DODD site visit",
    desc: "First-year providers fail or get cited at high rates. Weekly coaching catches gaps before a surveyor does — when one citation can pause intakes.",
  },
  {
    icon: Calendar,
    title: "6 months = the real ramp window",
    desc: "Most agencies don't stabilize billing, staffing, and documentation until month 4–6. A single consult can't fix that — sustained coaching can.",
  },
  {
    icon: TrendingUp,
    title: "Protects revenue, not just compliance",
    desc: "Coaching prevents the $2K–$15K mistakes (denied claims, MUI mishandling, missed credentialing) that wipe out a year of subscription savings.",
  },
  {
    icon: Headphones,
    title: "Accountability you can't fake",
    desc: "Weekly check-ins, action items, and a real human reviewing your work. The platform tells you what to do; coaching makes sure it actually gets done.",
  },
];

const whatsIncluded = [
  "Bi-weekly 1-on-1 video coaching sessions (12 sessions over 6 months)",
  "Personalized 90-day compliance roadmap, refreshed monthly",
  "Mock audit + site-visit prep before your first DODD review",
  "Direct review of your policies, POCs, and incident reports",
  "Priority message access between sessions (1 business day response)",
  "Enterprise-tier app access included for the full 6 months ($2,094 value)",
];

export function CoachingPackageCard() {
  return (
    <section className="py-12 md:py-16 bg-gradient-to-b from-background to-muted/30">
      <div className="container px-4 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <Badge variant="secondary" className="mb-3">
            <Users className="h-3 w-3 mr-1" />
            Add-On Package
          </Badge>
          <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-3">
            6-Month Compliance Coaching Package
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            For new and growing HCBS agencies who want a real human in their corner
            — not just software.
          </p>
        </motion.div>

        <Card className="border-2 border-primary/30 bg-gradient-to-br from-primary/5 via-background to-accent/5 shadow-xl overflow-hidden">
          <CardContent className="p-6 md:p-10">
            {/* Price block */}
            <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 mb-8 pb-6 border-b border-border">
              <div>
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-4xl md:text-5xl font-bold text-foreground">$500</span>
                  <span className="text-lg text-muted-foreground">/month</span>
                  <Badge className="ml-2 bg-primary/10 text-primary border-primary/20">
                    6-month commitment
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  $3,000 total · Enterprise app access included ($2,094 value) ·
                  Effective coaching cost: <strong className="text-foreground">~$75/session</strong>
                </p>
              </div>
              <Button asChild size="lg" className="gap-2 w-full md:w-auto">
                <Link to="/consultation">
                  Reserve Coaching Spot
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>

            {/* Why it matters */}
            <div className="mb-8">
              <h3 className="text-lg font-display font-bold text-foreground mb-4">
                Why this matters for HCBS providers
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                {whyItMatters.map((item) => (
                  <div key={item.title} className="flex gap-3">
                    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <item.icon className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-foreground mb-1">
                        {item.title}
                      </h4>
                      <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* What's included */}
            <div className="bg-muted/30 rounded-xl p-5">
              <h3 className="text-sm font-bold text-foreground mb-3 uppercase tracking-wide">
                What's included
              </h3>
              <ul className="space-y-2">
                {whatsIncluded.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-traffic-green shrink-0 mt-0.5" />
                    <span className="text-sm text-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="text-xs text-muted-foreground text-center mt-6">
              Most providers who skip coaching end up paying for it anyway — through
              denied claims, citations, or a failed first audit. This package is
              priced to be cheaper than one bad mistake.
            </p>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
