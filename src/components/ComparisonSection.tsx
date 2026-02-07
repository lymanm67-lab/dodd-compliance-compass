import { Card, CardContent } from "@/components/ui/card";
import { ScrollAnimation, StaggerContainer, HoverScale } from "@/components/ScrollAnimation";
import { BillableServicesSection } from "@/components/BillableServicesSection";
import { 
  Shield, 
  Bell, 
  Calendar, 
  ClipboardCheck,
  Check,
  X,
  TrendingUp,
  Lightbulb,
  DollarSign,
  Handshake
} from "lucide-react";

const benefits = [
  {
    icon: Shield,
    title: "Audit Readiness Focus",
    description: "Built specifically for DODD survey preparation, not billing workflows. Know exactly where you stand before surveyors arrive.",
    gradient: "from-emerald-500/20 to-teal-500/10",
    iconBg: "bg-emerald-500/20",
    iconColor: "text-emerald-400",
    borderColor: "border-emerald-500/30 hover:border-emerald-500/50"
  },
  {
    icon: Bell,
    title: "Real-Time DODD Updates",
    description: "Stay ahead of regulatory changes with instant notifications when Ohio DODD rules change. Never be caught off guard.",
    gradient: "from-amber-500/20 to-orange-500/10",
    iconBg: "bg-amber-500/20",
    iconColor: "text-amber-400",
    borderColor: "border-amber-500/30 hover:border-amber-500/50"
  },
  {
    icon: Calendar,
    title: "Site Prep & Compliance Calendar",
    description: "Comprehensive checklists and deadline tracking to ensure nothing falls through the cracks before your review.",
    gradient: "from-blue-500/20 to-indigo-500/10",
    iconBg: "bg-blue-500/20",
    iconColor: "text-blue-400",
    borderColor: "border-blue-500/30 hover:border-blue-500/50"
  },
  {
    icon: ClipboardCheck,
    title: "Free Compliance Snapshot",
    description: "Get an honest assessment of your compliance standing in 10 minutes—no pressure, no sales pitch, just clarity.",
    gradient: "from-violet-500/20 to-purple-500/10",
    iconBg: "bg-violet-500/20",
    iconColor: "text-violet-400",
    borderColor: "border-violet-500/30 hover:border-violet-500/50"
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
              Your Complete HCBS Provider Toolkit
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              From startup checklists and staff training to billing guidance and audit prep — FocusOS brings your 
              <strong> tools, resources, and compliance</strong> into one operating system.
            </p>
          </div>
        </ScrollAnimation>

        {/* Benefit Cards */}
        <StaggerContainer className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {benefits.map((benefit, index) => (
            <HoverScale key={index}>
              <Card className={`bg-gradient-to-br ${benefit.gradient} ${benefit.borderColor} hover:shadow-lg transition-all h-full`}>
                <CardContent className="pt-6">
                  <div className={`w-12 h-12 rounded-full ${benefit.iconBg} flex items-center justify-center mb-4`}>
                    <benefit.icon className={`h-6 w-6 ${benefit.iconColor}`} />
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

        {/* Works Alongside Billing Tools */}
        <ScrollAnimation variant="fadeUp" delay={0.1}>
          <Card className="mt-8 bg-gradient-to-br from-primary/5 to-secondary border-primary/20">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Handshake className="h-7 w-7 text-primary" />
                </div>
                <div className="text-center md:text-left">
                  <h3 className="font-semibold text-lg text-foreground mb-1">
                    Already Using Billing Software?
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    FDC works <strong>alongside</strong> your existing billing tools—we handle compliance so you can focus on operations. 
                    No need to switch; we complement what you already use.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </ScrollAnimation>

        {/* Often Missed Billing Opportunities */}
        <ScrollAnimation variant="fadeUp" delay={0.2}>
          <Card className="mt-6 bg-card border-accent/30">
            <CardContent className="p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                  <Lightbulb className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-foreground">
                    Often Missed Billing Opportunities
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Many providers leave money on the table by not knowing what services are billable
                  </p>
                </div>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  {
                    service: "Money Management",
                    description: "Assistance with budgeting, bill paying, and financial planning for individuals"
                  },
                  {
                    service: "Community Integration",
                    description: "Supporting individuals to participate in community activities and build connections"
                  },
                  {
                    service: "Transportation Services",
                    description: "Non-medical transportation to appointments, work, and community activities"
                  },
                  {
                    service: "Remote Support Services",
                    description: "Technology-based monitoring and support for individuals living independently"
                  },
                  {
                    service: "Interpreter Services",
                    description: "Language interpretation for individuals with communication barriers"
                  },
                  {
                    service: "Nutrition Services",
                    description: "Meal planning, dietary guidance, and nutrition education support"
                  }
                ].map((item, index) => (
                  <div 
                    key={index}
                    className="p-4 rounded-lg bg-muted/50 border border-border/50 hover:border-accent/30 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <DollarSign className="h-5 w-5 text-accent shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-foreground text-sm mb-1">{item.service}</h4>
                        <p className="text-xs text-muted-foreground">{item.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
            </CardContent>
          </Card>
        </ScrollAnimation>

        {/* DODD Billable Services Guide */}
        <BillableServicesSection />
      </div>
    </section>
  );
}
