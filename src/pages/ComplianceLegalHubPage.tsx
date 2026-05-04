import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Shield,
  FileText,
  ScrollText,
  FileCheck,
  Cookie,
  Building2,
  ArrowRight,
  Lock,
  Mail,
  ClipboardList,
  ShieldAlert,
  Gavel,
  Database,
} from "lucide-react";
import { useAutoSEO } from "@/hooks/useAutoSEO";
import { SEOHead, BreadcrumbSchema } from "@/components/SEOHead";

type Status = "live" | "soon";

interface ResourceCard {
  title: string;
  description: string;
  href: string;
  icon: typeof Shield;
  iconColor: string;
  status: Status;
  external?: boolean;
}

const resources: ResourceCard[] = [
  {
    title: "Trust & Security Center",
    description:
      "SOC 2 Type II, ISO 27001, GDPR, HIPAA safeguards. Download our security summary PDF for your client security reviews.",
    href: "/trust",
    icon: Shield,
    iconColor: "text-emerald-500",
    status: "live",
  },
  {
    title: "HIPAA Acknowledgment",
    description:
      "Review the mandatory HIPAA acknowledgment that gates access to all client data inside FocusOS.",
    href: "/hipaa-acknowledgment",
    icon: FileCheck,
    iconColor: "text-blue-500",
    status: "live",
  },
  {
    title: "Business Associate Agreement (BAA)",
    description:
      "Download our standard BAA (DRAFT v1). Required for HIPAA-covered entities handling PHI. Review with your legal counsel before execution.",
    href: "/legal/FocusOS-BAA.pdf",
    icon: FileText,
    iconColor: "text-violet-500",
    status: "live",
    external: true,
  },
  {
    title: "Terms of Service",
    description: "User agreement, acceptable use, and platform terms.",
    href: "/terms",
    icon: ScrollText,
    iconColor: "text-amber-500",
    status: "live",
  },
  {
    title: "Privacy Policy",
    description:
      "How we collect, store, and protect personal information for agency users and the clients you serve.",
    href: "/privacy",
    icon: Lock,
    iconColor: "text-rose-500",
    status: "live",
  },
  {
    title: "Cookie & Tracking Policy",
    description: "Cookies, analytics, and tracking technology disclosures.",
    href: "/cookies",
    icon: Cookie,
    iconColor: "text-orange-500",
    status: "live",
  },
  {
    title: "Data Processing Agreement (DPA)",
    description: "GDPR-aligned DPA for EU-impacted agencies, available on request via the platform Trust Center.",
    href: "https://trust.lovable.dev",
    icon: Building2,
    iconColor: "text-sky-500",
    status: "live",
    external: true,
  },
  {
    title: "Subprocessor List",
    description: "Current list of third-party services that may process your agency's data.",
    href: "/subprocessors",
    icon: FileText,
    iconColor: "text-teal-500",
    status: "live",
  },
  {
    title: "Security Questionnaire (CAIQ-Lite)",
    description:
      "Download our pre-filled CAIQ-Lite security questionnaire (17 control domains, ~40 questions) for your vendor review process.",
    href: "/legal/FocusOS-CAIQ-Lite.pdf",
    icon: ClipboardList,
    iconColor: "text-indigo-500",
    status: "live",
    external: true,
  },
  {
    title: "Incident Response Plan",
    description:
      "Our documented IRP covering severity classification, 72-hour breach notification SLA, and post-incident review procedures.",
    href: "/legal/FocusOS-Incident-Response-Plan.pdf",
    icon: ShieldAlert,
    iconColor: "text-red-500",
    status: "live",
    external: true,
  },
  {
    title: "Acceptable Use Policy",
    description:
      "Permitted use, prohibited activities, AI output guardrails, and enforcement procedures for all FocusOS users.",
    href: "/legal/FocusOS-Acceptable-Use-Policy.pdf",
    icon: Gavel,
    iconColor: "text-fuchsia-500",
    status: "live",
    external: true,
  },
  {
    title: "Data Retention & Deletion Policy",
    description:
      "Retention schedule for PHI, audit logs, billing, and backups — including 30-day off-boarding window and secure deletion method.",
    href: "/legal/FocusOS-Data-Retention-Policy.pdf",
    icon: Database,
    iconColor: "text-cyan-500",
    status: "live",
    external: true,
  },
];

export default function ComplianceLegalHubPage() {
  useAutoSEO();

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Compliance & Legal Center"
        description="FocusOS™ Compliance & Legal hub: Trust & Security Center, HIPAA, BAA, Terms, Privacy, and DPA resources for Ohio HCBS providers."
        keywords="FocusOS compliance, HIPAA BAA, HCBS legal, DODD provider security, terms of service, privacy policy, DPA"
        url="/compliance-legal"
      />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Compliance & Legal", url: "/compliance-legal" },
        ]}
      />

      {/* Hero */}
      <section className="border-b border-border bg-gradient-to-b from-primary/5 to-background">
        <div className="container px-4 py-12 md:py-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto text-center"
          >
            <Badge variant="outline" className="mb-4 border-emerald-500/50 text-emerald-600">
              <Shield className="w-3 h-3 mr-1" />
              Compliance & Legal Center
            </Badge>
            <h1 className="text-4xl md:text-5xl font-display font-bold tracking-tight mb-4">
              Compliance & Legal Resources
            </h1>
            <p className="text-lg text-muted-foreground">
              Everything your security, compliance, and legal teams need — security certifications,
              HIPAA documentation, agreements, and platform policies in one place.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Resources grid */}
      <section className="container px-4 py-12">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
          {resources.map((r, idx) => {
            const Icon = r.icon;
            const inner = (
              <Card className="h-full hover:shadow-md transition-shadow border-border/60 hover:border-primary/40">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <div className={`p-2 rounded-lg bg-muted ${r.iconColor}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    {r.status === "soon" ? (
                      <Badge variant="secondary" className="text-[10px]">
                        Coming soon
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-[10px] border-emerald-500/40 text-emerald-600">
                        Available
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-base mt-3 flex items-center gap-1">
                    {r.title}
                    {r.status === "live" && (
                      <ArrowRight className="w-4 h-4 text-muted-foreground" />
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{r.description}</p>
                </CardContent>
              </Card>
            );

            if (r.status === "soon") {
              return (
                <motion.div
                  key={r.title}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 0.7, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.04 }}
                  className="cursor-not-allowed"
                >
                  {inner}
                </motion.div>
              );
            }

            return (
              <motion.div
                key={r.title}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.04 }}
              >
                {r.external ? (
                  <a
                    href={r.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    {...(r.href.endsWith(".pdf") ? { download: "" } : {})}
                  >
                    {inner}
                  </a>
                ) : (
                  <Link to={r.href}>{inner}</Link>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Contact strip */}
        <div className="mt-10 max-w-3xl mx-auto">
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-semibold">Need a document not listed here?</p>
                  <p className="text-sm text-muted-foreground">
                    Email <a href="mailto:info@focuseddriven.com" className="underline">info@focuseddriven.com</a> to request a signed BAA, our pre-filled CAIQ-Lite security questionnaire, or to submit your own questionnaire (typical response: 5 business days).
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
