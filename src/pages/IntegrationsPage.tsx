import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plug, ArrowRight, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { useAutoSEO } from "@/hooks/useAutoSEO";
import { IntegrationsGrid } from "@/components/integrations/IntegrationsGrid";
import { IntegrationsFAQ } from "@/components/integrations/IntegrationsFAQ";
import { HIPAATrustBadge } from "@/components/shared/HIPAATrustBadge";

export default function IntegrationsPage() {
  useAutoSEO({
    title: "Integrations & Exports — ARC, MARS, PAWS | FocusOS",
    description:
      "FocusOS feeds Ohio DODD portals like MARS, ARC, PAWS, ImagineIS and EVV aggregators with upload-ready exports. HIPAA-compliant, BAA available.",
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="container px-4 py-16 md:py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto text-center"
          >
            <Badge variant="outline" className="mb-4 border-primary/50 text-primary">
              <Plug className="w-3 h-3 mr-1" />
              Integrations & Exports
            </Badge>
            <h1 className="text-3xl md:text-5xl font-bold mb-5 leading-tight">
              FocusOS is the system of record that feeds{" "}
              <span className="text-primary">ARC, MARS &amp; PAWS</span>.
            </h1>
            <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
              No vendor truly two-way syncs with Ohio DODD portals — they're closed systems.
              What we do instead: generate upload-ready files and reconciliation reports so
              your team stops double-entering data into ARC, MARS, PAWS, ImagineIS, and your
              EVV aggregator.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center mb-6">
              <Button asChild size="lg">
                <a href="#systems">
                  See Supported Systems <ArrowRight className="ml-2 h-4 w-4" />
                </a>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/security-compliance">
                  <ShieldCheck className="mr-2 h-4 w-4" />
                  HIPAA &amp; Security
                </Link>
              </Button>
            </div>

            <div className="flex justify-center">
              <HIPAATrustBadge />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Grid */}
      <div id="systems">
        <IntegrationsGrid />
      </div>

      {/* FAQ */}
      <IntegrationsFAQ />

      {/* Bottom CTA */}
      <section className="py-16 bg-background">
        <div className="container px-4">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              Want to talk about your portal stack?
            </h2>
            <p className="text-muted-foreground mb-6">
              We'll walk you through how FocusOS data flows into MARS, ARC, PAWS, and your
              EVV aggregator — and where you can stop double-entering today.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button asChild size="lg">
                <Link to="/scheduling">
                  Book a 15-min Integration Call <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <a href="mailto:info@focuseddriven.com?subject=BAA%20Request">
                  Request a BAA
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
