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
  Handshake,
  FileSearch,
  BookOpen,
  FileText,
  Heart,
  CreditCard,
  Award,
  Users,
  Clock,
  Bot,
  UserCheck
} from "lucide-react";

const benefits = [
  {
    icon: Shield,
    title: "Compliance & Audit Readiness",
    description: "Audit prep checklists, site visit tools, and real-time compliance scoring so you're always survey-ready.",
    gradient: "from-emerald-500/20 to-teal-500/10",
    iconBg: "bg-emerald-500/20",
    iconColor: "text-emerald-400",
    borderColor: "border-emerald-500/30 hover:border-emerald-500/50"
  },
  {
    icon: Lightbulb,
    title: "Training & Resources",
    description: "LifeCourse Framework, Paperwork Playbook, Buckeye HCBS training, and staff certification tracking in one place.",
    gradient: "from-amber-500/20 to-orange-500/10",
    iconBg: "bg-amber-500/20",
    iconColor: "text-amber-400",
    borderColor: "border-amber-500/30 hover:border-amber-500/50"
  },
  {
    icon: Calendar,
    title: "Operations & Scheduling",
    description: "EVV documentation, compliance calendars, startup checklists, and deadline tracking to keep your agency running smoothly.",
    gradient: "from-blue-500/20 to-indigo-500/10",
    iconBg: "bg-blue-500/20",
    iconColor: "text-blue-400",
    borderColor: "border-blue-500/30 hover:border-blue-500/50"
  },
  {
    icon: DollarSign,
    title: "Billing & Financial Tools",
    description: "Billing guidance, waiver comparisons, startup cost calculators, and MCO credentialing resources to protect your revenue.",
    gradient: "from-violet-500/20 to-purple-500/10",
    iconBg: "bg-violet-500/20",
    iconColor: "text-violet-400",
    borderColor: "border-violet-500/30 hover:border-violet-500/50"
  }
];

const comparisonData = [
  { feature: "Audit/Survey Preparation Tools", generic: false, focusOS: true, icon: FileSearch, color: "text-emerald-500" },
  { feature: "Real-Time DODD Rule Change Alerts", generic: false, focusOS: true, icon: Bell, color: "text-red-400" },
  { feature: "Paperwork Playbook & Startup Checklists", generic: false, focusOS: true, icon: FileText, color: "text-amber-500" },
  { feature: "LifeCourse Framework & Waiver Comparisons", generic: false, focusOS: true, icon: Heart, color: "text-pink-500" },
  { feature: "Billing Guidance & MCO Credentialing", generic: false, focusOS: true, icon: CreditCard, color: "text-violet-500" },
  { feature: "Staff Certification & Training Tracking", generic: true, focusOS: true, icon: Award, color: "text-blue-500" },
  { feature: "EVV Documentation & Compliance Calendar", generic: true, focusOS: true, icon: Calendar, color: "text-teal-500" },
  { feature: "Free Compliance Snapshot Assessment", generic: false, focusOS: true, icon: ClipboardCheck, color: "text-cyan-500" },
  { feature: "Built by a Former DODD Provider", generic: false, focusOS: true, icon: UserCheck, color: "text-orange-500" },
  { feature: "Ohio-Specific Regulatory Content & Scenarios", generic: false, focusOS: true, icon: BookOpen, color: "text-indigo-500" },
  { feature: "AI Compliance Coach & Mock Audit Tools", generic: false, focusOS: true, icon: Bot, color: "text-fuchsia-500" },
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
                          <span className="text-sm">Generic</span>
                          <span className="text-xs font-normal">Software</span>
                        </div>
                      </th>
                      <th className="text-center p-4 font-semibold text-accent bg-accent/5 min-w-[140px]">
                        <div className="flex flex-col items-center gap-1">
                          <span className="text-sm">FocusOS</span>
                          <span className="text-xs font-normal">HCBS Toolkit</span>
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
                          <div className="flex items-center gap-2.5">
                            <row.icon className={`h-4 w-4 shrink-0 ${row.color}`} />
                            {row.feature}
                          </div>
                        </td>
                        <td className="p-4 text-center">
                          {row.generic ? (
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
                          {row.focusOS ? (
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
                     FocusOS works <strong>alongside</strong> your existing billing tools—we handle compliance, training, operations, and audit readiness so you can focus on serving individuals. 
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
                    description: "Assistance with budgeting, bill paying, and financial planning for individuals",
                    color: "text-emerald-500",
                    bg: "bg-emerald-500/10",
                  },
                  {
                    service: "Community Integration",
                    description: "Supporting individuals to participate in community activities and build connections",
                    color: "text-blue-500",
                    bg: "bg-blue-500/10",
                  },
                  {
                    service: "Transportation Services",
                    description: "Non-medical transportation to appointments, work, and community activities",
                    color: "text-amber-500",
                    bg: "bg-amber-500/10",
                  },
                  {
                    service: "Remote Support Services",
                    description: "Technology-based monitoring and support for individuals living independently",
                    color: "text-violet-500",
                    bg: "bg-violet-500/10",
                  },
                  {
                    service: "Interpreter Services",
                    description: "Language interpretation for individuals with communication barriers",
                    color: "text-pink-500",
                    bg: "bg-pink-500/10",
                  },
                  {
                    service: "Nutrition Services",
                    description: "Meal planning, dietary guidance, and nutrition education support",
                    color: "text-teal-500",
                    bg: "bg-teal-500/10",
                  }
                ].map((item, index) => (
                  <div 
                    key={index}
                    className="p-4 rounded-lg bg-muted/50 border border-border/50 hover:border-accent/30 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-8 h-8 rounded-lg ${item.bg} flex items-center justify-center shrink-0 mt-0.5`}>
                        <DollarSign className={`h-4 w-4 ${item.color}`} />
                      </div>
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
