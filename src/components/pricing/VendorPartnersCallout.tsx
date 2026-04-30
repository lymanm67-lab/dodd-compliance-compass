import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Wallet,
  Building2,
  ShieldCheck,
  Landmark,
  Stethoscope,
  Truck,
  Handshake,
  Sparkles,
} from "lucide-react";

type IntegrationType = "OAuth Sync" | "In-App Tracker" | "Introductions Available" | "Coming Soon";

const INTEGRATION_STYLES: Record<IntegrationType, string> = {
  "OAuth Sync": "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
  "In-App Tracker": "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/30",
  "Introductions Available": "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30",
  "Coming Soon": "bg-muted text-muted-foreground border-border",
};

const PARTNERS: Array<{
  icon: typeof Wallet;
  iconColor: string;
  title: string;
  examples: string;
  benefit: string;
  integration: IntegrationType;
}> = [
  {
    icon: Wallet,
    iconColor: "text-emerald-500",
    title: "Payroll Providers",
    examples: "QuickBooks Payroll, Gusto",
    benefit: "Live OAuth sync today. ADP & Paychex on the roadmap.",
    integration: "OAuth Sync",
  },
  {
    icon: Building2,
    iconColor: "text-blue-500",
    title: "MCO Credentialing",
    examples: "CareSource, Molina, Buckeye, Anthem, AmeriHealth",
    benefit: "In-app deadline tracker and credentialing checklist (no public MCO API exists).",
    integration: "In-App Tracker",
  },
  {
    icon: ShieldCheck,
    iconColor: "text-violet-500",
    title: "Insurance Carriers",
    examples: "General Liability, Professional Liability, Workers' Comp, Bonding",
    benefit: "Warm intros to HCBS-experienced brokers as we sign partner agreements.",
    integration: "Introductions Available",
  },
  {
    icon: Landmark,
    iconColor: "text-amber-500",
    title: "Lending & Capital",
    examples: "SBA lenders, factoring companies, business credit builders",
    benefit: "Lender introductions for receivables financing as partnerships are formalized.",
    integration: "Introductions Available",
  },
  {
    icon: Stethoscope,
    iconColor: "text-rose-500",
    title: "Clinical Partners",
    examples: "RN consultants, behavioral specialists, telehealth providers",
    benefit: "Partner directory in development — outreach to vetted clinicians underway.",
    integration: "Coming Soon",
  },
  {
    icon: Truck,
    iconColor: "text-cyan-500",
    title: "Operational Vendors",
    examples: "EVV systems, accounting firms, IT/HIPAA, legal counsel",
    benefit: "Vetted vendor list in development — formal agreements being negotiated.",
    integration: "Coming Soon",
  },
];

export function VendorPartnersCallout() {
  return (
    <section className="py-12 bg-gradient-to-b from-background via-primary/5 to-background">
      <div className="container px-4 max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <Badge variant="secondary" className="mb-3 bg-primary/10 text-primary border-primary/20">
            <Handshake className="h-3 w-3 mr-1" />
            Agency Tier & Up
          </Badge>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3">
            Vendor Partner Network
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg max-w-2xl mx-auto">
            Skip months of vetting. <strong>Agency tier</strong> unlocks the integrations and
            vendor introductions HCBS providers actually need — starting with live payroll sync
            and an MCO credentialing tracker, with more partnerships rolling out as agreements
            are signed.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {PARTNERS.map((partner, i) => {
            const Icon = partner.icon;
            return (
              <motion.div
                key={partner.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="h-full hover:shadow-lg hover:border-primary/30 transition-all">
                  <CardContent className="p-5">
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                        <Icon className={`h-5 w-5 ${partner.iconColor}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-foreground text-base">{partner.title}</h3>
                        <Badge
                          variant="outline"
                          className={`mt-1 text-[10px] font-medium ${INTEGRATION_STYLES[partner.integration]}`}
                        >
                          {partner.integration}
                        </Badge>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">
                      <span className="font-semibold text-foreground/80">Examples:</span>{" "}
                      {partner.examples}
                    </p>
                    <p className="text-sm text-foreground/90 flex items-start gap-1.5">
                      <Sparkles className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                      <span>{partner.benefit}</span>
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6 italic max-w-3xl mx-auto">
          Live integrations today: <strong>QuickBooks &amp; Gusto payroll OAuth</strong> and the
          <strong> MCO credentialing tracker</strong>. Other categories show partnership status
          honestly — &ldquo;Introductions Available&rdquo; means we&rsquo;ll personally connect you, and
          &ldquo;Coming Soon&rdquo; means agreements are still being negotiated. Status is updated as
          new partners are signed.
        </p>
      </div>
    </section>
  );
}
