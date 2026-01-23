import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { domains } from "@/complianceContent";
import { 
  Building2, 
  Shield, 
  Users, 
  Compass, 
  Award,
  ArrowRight,
  CheckCircle2,
  Play,
  Sparkles
} from "lucide-react";

const iconMap = {
  Structure: Building2,
  Compliance: Shield,
  Accountability: Users,
  Leadership: Compass,
  Excellence: Award,
};

const steps = [
  {
    number: "01",
    title: "Take the Snapshot",
    description: "Answer quick questions about your agency's current practices across 5 key domains. Takes just 5 minutes.",
    icon: Play
  },
  {
    number: "02",
    title: "Get Your Results",
    description: "See a clear traffic-light dashboard showing which areas are green, yellow, or red.",
    icon: CheckCircle2
  },
  {
    number: "03",
    title: "Follow Recommendations",
    description: "Receive plain-language action items tailored to your specific situation and risk level.",
    icon: Sparkles
  }
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PageSEOConfig page="about" />
      <Header />
      
      <main className="flex-1">
        {/* Hero */}
        <section className="py-16 md:py-24 bg-gradient-hero">
          <div className="container px-4">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl font-display font-bold text-primary-foreground mb-6">
                How It Works
              </h1>
              <p className="text-lg text-primary-foreground/80 mb-8">
                The SCALE Effect Blueprint is a proven framework for Ohio DODD agency compliance. 
                Learn how our five interconnected domains help you thrive.
              </p>
            </div>
          </div>
        </section>

        {/* Steps Section */}
        <section className="py-16 md:py-20 bg-background">
          <div className="container px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-display font-bold text-foreground mb-4">
                Three Simple Steps
              </h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                Get from uncertainty to clarity in minutes, not months
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-12">
              {steps.map((step, index) => (
                <Card key={index} className="relative overflow-hidden group hover:shadow-lg transition-shadow">
                  <div className="absolute top-0 left-0 w-full h-1 bg-accent" />
                  <CardContent className="pt-8 pb-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-accent group-hover:text-accent-foreground transition-colors">
                      <step.icon className="w-6 h-6 text-accent group-hover:text-accent-foreground" />
                    </div>
                    <span className="text-4xl font-display font-bold text-accent/30">
                      {step.number}
                    </span>
                    <h3 className="text-lg font-semibold text-foreground mt-2 mb-2">
                      {step.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {step.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="text-center">
              <Link to="/snapshot">
                <Button size="lg" className="group">
                  Start Your Snapshot
                  <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* SCALE Framework Section */}
        <section className="py-16 md:py-20 bg-muted/30">
          <div className="container px-4">
            <div className="text-center mb-12">
              <span className="text-accent font-semibold text-sm uppercase tracking-wider">
                The Framework
              </span>
              <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mt-2 mb-4">
                The SCALE Effect Blueprint
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Five interconnected domains that determine whether your agency thrives or just survives
              </p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 max-w-6xl mx-auto">
              {domains.map((domain) => {
                const Icon = iconMap[domain.scaleKey];
                return (
                  <Card 
                    key={domain.id} 
                    className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden"
                  >
                    <div className="h-1 bg-accent" />
                    <CardContent className="pt-6 text-center">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-accent group-hover:text-accent-foreground transition-colors">
                        <Icon className="w-6 h-6 text-primary group-hover:text-accent-foreground" />
                      </div>
                      <span className="text-2xl font-display font-bold text-accent">
                        {domain.scaleKey.charAt(0)}
                      </span>
                      <h3 className="text-lg font-semibold text-foreground mt-1">{domain.scaleKey}</h3>
                      <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                        {domain.description}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Framework Details */}
            <div className="mt-16 max-w-4xl mx-auto">
              <div className="grid md:grid-cols-2 gap-8">
                {domains.slice(0, 4).map((domain) => {
                  const Icon = iconMap[domain.scaleKey];
                  return (
                    <div key={domain.id} className="flex gap-4">
                      <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                        <Icon className="w-5 h-5 text-accent" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground mb-1">
                          {domain.scaleKey}
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          {domain.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 bg-primary text-primary-foreground">
          <div className="container px-4">
            <div className="max-w-2xl mx-auto text-center">
              <h2 className="text-2xl md:text-3xl font-display font-bold mb-4">
                Ready to See Where You Stand?
              </h2>
              <p className="text-primary-foreground/80 mb-6">
                Take the free Compliance Snapshot and get personalized recommendations in 5 minutes.
              </p>
              <Link to="/snapshot">
                <Button variant="hero" size="lg" className="group">
                  Start Free Snapshot
                  <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
