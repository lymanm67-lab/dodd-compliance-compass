import { Card, CardContent } from "@/components/ui/card";
import { ScrollAnimation, StaggerContainer, HoverScale } from "@/components/ScrollAnimation";
import { 
  Shield, 
  Bell, 
  Calendar, 
  ClipboardCheck,
  Check,
  X,
  TrendingUp
} from "lucide-react";

const benefits = [
  {
    icon: Shield,
    title: "Audit Readiness Focus",
    description: "Built specifically for DODD survey preparation, not billing workflows. Know exactly where you stand before surveyors arrive."
  },
  {
    icon: Bell,
    title: "Real-Time DODD Updates",
    description: "Stay ahead of regulatory changes with instant notifications when Ohio DODD rules change. Never be caught off guard."
  },
  {
    icon: Calendar,
    title: "Site Prep & Compliance Calendar",
    description: "Comprehensive checklists and deadline tracking to ensure nothing falls through the cracks before your review."
  },
  {
    icon: ClipboardCheck,
    title: "Free Compliance Snapshot",
    description: "Get an honest assessment of your compliance standing in 10 minutes—no pressure, no sales pitch, just clarity."
  }
];

const comparisonData = [
  { feature: "Audit/Survey Preparation Tools", billingFirst: false, complianceFirst: true },
  { feature: "Real-Time DODD Rule Change Alerts", billingFirst: false, complianceFirst: true },
  { feature: "Site Visit Prep Checklists", billingFirst: false, complianceFirst: true },
  { feature: "Compliance Calendar & Reminders", billingFirst: false, complianceFirst: true },
  { feature: "POC (Plan of Correction) Helper", billingFirst: false, complianceFirst: true },
  { feature: "Staff Certification Tracking", billingFirst: true, complianceFirst: true },
  { feature: "Training Compliance Monitoring", billingFirst: true, complianceFirst: true },
  { feature: "Free Compliance Assessment", billingFirst: false, complianceFirst: true },
];

export function ComparisonSection() {
  return (
    <section className="py-16 px-4 bg-gradient-to-b from-background to-secondary/30">
      <div className="container mx-auto max-w-6xl">
        {/* Section Header */}
        <ScrollAnimation variant="fadeUp">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-medium mb-4">
              <TrendingUp className="h-4 w-4" />
              WHY CHOOSE FDC
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              Compliance-First, Not Billing-First
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Most DD agency software focuses on billing and operations. We focus on what keeps you 
              licensed: <strong>audit readiness and compliance</strong>.
            </p>
          </div>
        </ScrollAnimation>

        {/* Benefit Cards */}
        <StaggerContainer className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {benefits.map((benefit, index) => (
            <HoverScale key={index}>
              <Card className="bg-card border-accent/20 hover:border-accent/40 hover:shadow-lg transition-all h-full">
                <CardContent className="pt-6">
                  <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mb-4">
                    <benefit.icon className="h-6 w-6 text-accent" />
                  </div>
                  <h3 className="font-semibold text-lg text-foreground mb-2">{benefit.title}</h3>
                  <p className="text-muted-foreground text-sm">{benefit.description}</p>
                </CardContent>
              </Card>
            </HoverScale>
          ))}
        </StaggerContainer>

        {/* Comparison Table */}
        <ScrollAnimation variant="scale">
          <Card className="bg-card border-border overflow-hidden">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left p-4 font-semibold text-foreground bg-muted/50">
                        Feature
                      </th>
                      <th className="text-center p-4 font-semibold text-muted-foreground bg-muted/50 min-w-[140px]">
                        <div className="flex flex-col items-center gap-1">
                          <span className="text-sm">Billing-First</span>
                          <span className="text-xs font-normal">Tools</span>
                        </div>
                      </th>
                      <th className="text-center p-4 font-semibold text-accent bg-accent/5 min-w-[140px]">
                        <div className="flex flex-col items-center gap-1">
                          <span className="text-sm">Compliance-First</span>
                          <span className="text-xs font-normal">(FDC Hub)</span>
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparisonData.map((row, index) => (
                      <tr 
                        key={index} 
                        className={`border-b border-border/50 ${index % 2 === 0 ? 'bg-background' : 'bg-muted/20'}`}
                      >
                        <td className="p-4 text-foreground text-sm">
                          {row.feature}
                        </td>
                        <td className="p-4 text-center">
                          {row.billingFirst ? (
                            <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[hsl(var(--traffic-yellow))]/20">
                              <Check className="h-4 w-4 text-[hsl(var(--traffic-yellow))]" />
                            </div>
                          ) : (
                            <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-destructive/10">
                              <X className="h-4 w-4 text-destructive" />
                            </div>
                          )}
                        </td>
                        <td className="p-4 text-center bg-accent/5">
                          {row.complianceFirst ? (
                            <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[hsl(var(--traffic-green))]/20">
                              <Check className="h-4 w-4 text-[hsl(var(--traffic-green))]" />
                            </div>
                          ) : (
                            <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-destructive/10">
                              <X className="h-4 w-4 text-destructive" />
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {/* Bottom CTA */}
              <div className="p-6 bg-gradient-to-r from-accent/5 to-primary/5 border-t border-border">
                <p className="text-center text-muted-foreground text-sm">
                  <strong className="text-foreground">The difference is clear:</strong> While others help you bill, 
                  we help you <span className="text-accent font-semibold">stay licensed and audit-ready</span>.
                </p>
              </div>
            </CardContent>
          </Card>
        </ScrollAnimation>
      </div>
    </section>
  );
}
