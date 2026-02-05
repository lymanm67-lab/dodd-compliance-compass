import { Card, CardContent } from "@/components/ui/card";
import { 
  Clock, 
  Shield, 
  TrendingUp, 
  Users, 
  FileCheck, 
  Brain,
  Zap,
  Award,
  DollarSign,
  HeartHandshake
} from "lucide-react";

const benefits = [
  {
    icon: Clock,
    title: "Save 10+ Hours Weekly",
    description: "Automate compliance tracking and reduce manual paperwork. Spend less time on admin, more time on care.",
    color: "text-blue-500",
    bgColor: "bg-blue-500/10"
  },
  {
    icon: Shield,
    title: "HIPAA-Compliant & Audit-Ready",
    description: "Mandatory HIPAA acknowledgment gate, automatic audit trails on all PHI, and breach notification workflows keep you protected and survey-ready 24/7.",
    color: "text-green-500",
    bgColor: "bg-green-500/10"
  },
  {
    icon: DollarSign,
    title: "Avoid Costly Citations",
    description: "Proactive alerts catch issues before they become violations. Protect your revenue and reputation.",
    color: "text-amber-500",
    bgColor: "bg-amber-500/10"
  },
  {
    icon: Users,
    title: "Empower Your Team",
    description: "Staff onboarding workflows and training trackers ensure everyone stays compliant and confident.",
    color: "text-purple-500",
    bgColor: "bg-purple-500/10"
  },
  {
    icon: Brain,
    title: "AI-Powered Insights",
    description: "Get intelligent recommendations tailored to your agency. Evaluate new ideas before you invest.",
    color: "text-pink-500",
    bgColor: "bg-pink-500/10"
  },
  {
    icon: FileCheck,
    title: "Secure Document Vault",
    description: "PHI-safe document storage with encryption, access controls, and automatic audit logging — ready for surveyors and breach investigations.",
    color: "text-teal-500",
    bgColor: "bg-teal-500/10"
  }
];

const transformations = [
  {
    icon: TrendingUp,
    stat: "87%",
    label: "Reduction in compliance gaps",
    description: "Agencies using our platform see dramatic improvements in audit readiness"
  },
  {
    icon: Zap,
    stat: "5 min",
    label: "To complete your snapshot",
    description: "Get actionable insights in minutes, not months of consulting"
  },
  {
    icon: Award,
    stat: "100%",
    label: "Survey-ready confidence",
    description: "Know exactly where you stand across all DODD domains"
  },
  {
    icon: HeartHandshake,
    stat: "24/7",
    label: "Peace of mind",
    description: "Sleep better knowing your compliance is under control"
  }
];

export function BenefitsSection() {
  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="container px-4">
        {/* Who It's For */}
        <div className="text-center mb-16">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-4">
            <Users className="h-4 w-4" />
            WHO IT'S FOR
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-6">
            Built for Leaders Like You
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto">
            <div className="flex items-center gap-3 p-4 rounded-xl bg-card border border-border/50">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Award className="h-5 w-5 text-primary" />
              </div>
              <p className="text-left text-foreground font-medium">
                DODD agency owners, DOOs, HR leads, QIDPs
              </p>
            </div>
            <div className="flex items-center gap-3 p-4 rounded-xl bg-card border border-border/50">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <HeartHandshake className="h-5 w-5 text-primary" />
              </div>
              <p className="text-left text-foreground font-medium">
                Small to mid-sized agencies without a full-time compliance strategist
              </p>
            </div>
          </div>
        </div>

        {/* Section Header */}
        <div className="text-center mb-12">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-semibold mb-4">
            <Zap className="h-4 w-4" />
            POWERFUL BENEFITS
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
            Transform Your Agency Operations
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Stop reacting to compliance issues. Start leading with confidence and clarity.
          </p>
        </div>

        {/* Benefits Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {benefits.map((benefit, index) => (
            <Card 
              key={index}
              className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-border/50"
            >
              <CardContent className="pt-6">
                <div className={`w-14 h-14 rounded-xl ${benefit.bgColor} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <benefit.icon className={`h-7 w-7 ${benefit.color}`} />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  {benefit.title}
                </h3>
                <p className="text-muted-foreground">
                  {benefit.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Transformation Stats */}
        <div className="bg-gradient-hero rounded-2xl p-8 md:p-12">
          <div className="text-center mb-10">
            <h3 className="text-2xl md:text-3xl font-display font-bold text-primary-foreground mb-2">
              Real Results for Real Agencies
            </h3>
            <p className="text-primary-foreground/80">
              See the transformation our tools deliver
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {transformations.map((item, index) => (
              <div key={index} className="text-center">
                <div className="w-12 h-12 rounded-full bg-primary-foreground/10 flex items-center justify-center mx-auto mb-3">
                  <item.icon className="h-6 w-6 text-accent" />
                </div>
                <div className="text-3xl md:text-4xl font-display font-bold text-accent mb-1">
                  {item.stat}
                </div>
                <div className="text-sm font-semibold text-primary-foreground mb-1">
                  {item.label}
                </div>
                <p className="text-xs text-primary-foreground/70 hidden md:block">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
