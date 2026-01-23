import { Card, CardContent } from "@/components/ui/card";
import { 
  Star, 
  Quote, 
  Clock, 
  Shield, 
  DollarSign, 
  Award,
  HeartHandshake
} from "lucide-react";

const stats = [
  { value: "500+", label: "Agencies Served" },
  { value: "98%", label: "Satisfaction Rate" },
  { value: "5 min", label: "To Complete Snapshot" },
  { value: "Ohio", label: "DODD Focused" }
];

const keyBenefits = [
  {
    icon: Clock,
    title: "Save 10+ Hours Weekly",
    description: "Automate compliance tracking and reduce manual paperwork."
  },
  {
    icon: Shield,
    title: "Stay Audit-Ready 24/7",
    description: "Real-time dashboards show exactly where you stand."
  },
  {
    icon: DollarSign,
    title: "Avoid Costly Citations",
    description: "Proactive alerts catch issues before they become violations."
  }
];

const testimonial = {
  quote: "This app completely changed how we prepare for surveys. We went from anxious scrambling to confident readiness.",
  author: "Maria S.",
  role: "Agency Owner, Columbus, OH",
  rating: 5
};

export function CombinedSocialProof() {
  return (
    <section className="py-16 md:py-20 bg-muted/30">
      <div className="container px-4">
        {/* Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-12">
          {stats.map((stat, index) => (
            <div key={index} className="text-center p-4 rounded-xl bg-background border border-border/50">
              <div className="text-2xl md:text-3xl font-display font-bold text-primary mb-1">
                {stat.value}
              </div>
              <div className="text-sm text-muted-foreground font-medium">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Benefits + Testimonial Grid */}
        <div className="grid md:grid-cols-2 gap-8 items-center max-w-5xl mx-auto">
          {/* Key Benefits */}
          <div className="space-y-4">
            <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-6">
              Why Agencies Trust Us
            </h2>
            {keyBenefits.map((benefit, index) => (
              <div 
                key={index}
                className="flex items-start gap-4 p-4 rounded-xl bg-background border border-border/50"
              >
                <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                  <benefit.icon className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">{benefit.title}</h3>
                  <p className="text-sm text-muted-foreground">{benefit.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Featured Testimonial */}
          <Card className="bg-gradient-hero text-primary-foreground border-0">
            <CardContent className="pt-6 pb-8 px-6">
              <div className="flex gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 fill-accent text-accent" />
                ))}
              </div>
              
              <div className="relative mb-6">
                <Quote className="absolute -top-2 -left-2 h-10 w-10 text-primary-foreground/20" />
                <p className="text-lg pl-8 italic text-primary-foreground/90 leading-relaxed">
                  "{testimonial.quote}"
                </p>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                  <span className="text-sm font-bold text-accent">
                    {testimonial.author.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <div>
                  <p className="font-semibold">{testimonial.author}</p>
                  <p className="text-sm text-primary-foreground/70">{testimonial.role}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Trust Badges */}
        <div className="mt-12 text-center">
          <div className="flex flex-wrap justify-center gap-6 items-center opacity-70">
            <div className="flex items-center gap-2 text-foreground font-medium text-sm">
              <Award className="h-5 w-5 text-accent" />
              DODD Aligned
            </div>
            <div className="flex items-center gap-2 text-foreground font-medium text-sm">
              <Shield className="h-5 w-5 text-accent" />
              Secure & Private
            </div>
            <div className="flex items-center gap-2 text-foreground font-medium text-sm">
              <HeartHandshake className="h-5 w-5 text-accent" />
              Ohio Focused
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
