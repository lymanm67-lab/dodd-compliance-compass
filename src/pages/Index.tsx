import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CoreValuesSection } from "@/components/CoreValuesSection";
import { domains } from "@/complianceContent";
import { 
  Shield, 
  CheckCircle2, 
  ArrowRight, 
  Building2, 
  Users, 
  Compass, 
  Award,
  Sparkles
} from "lucide-react";

const iconMap = {
  Structure: Building2,
  Compliance: Shield,
  Accountability: Users,
  Leadership: Compass,
  Excellence: Award,
};

export default function Index() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-hero py-20 md:py-32">
          {/* Decorative elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-40 -right-40 w-80 h-80 bg-accent/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-accent/10 rounded-full blur-3xl" />
          </div>
          
          <div className="container relative z-10 px-4">
            <div className="max-w-3xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 bg-primary-foreground/10 border border-primary-foreground/20 rounded-full px-4 py-2 mb-6 animate-fade-up">
                <Sparkles className="w-4 h-4 text-accent" />
                <span className="text-sm font-medium text-primary-foreground">
                  For Ohio DODD Agency Leaders
                </span>
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold text-primary-foreground mb-6 animate-fade-up stagger-1">
                Stay Audit-Ready
                <span className="block text-gradient-gold">Without the Guesswork</span>
              </h1>
              
              <p className="text-lg md:text-xl text-primary-foreground/80 mb-8 animate-fade-up stagger-2 max-w-2xl mx-auto">
                Take our quick Compliance Snapshot to see where your agency stands across key DODD domains. 
                Get actionable insights in minutes, not months.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-up stagger-3">
                <Link to="/assessment">
                  <Button variant="hero" size="xl" className="w-full sm:w-auto group">
                    Start Your Snapshot
                    <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                  </Button>
                </Link>
                <a href="#scale-framework">
                  <Button variant="heroOutline" size="xl" className="w-full sm:w-auto">
                    Learn About SCALE
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* What You'll Get Section */}
        <section className="py-16 md:py-24 bg-background">
          <div className="container px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
                What You'll Get
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                A quick assessment with real results, not just another survey
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {[
                {
                  icon: Shield,
                  title: "Traffic Light Dashboard",
                  description: "See at a glance which compliance areas are green, yellow, or red across all DODD domains."
                },
                {
                  icon: CheckCircle2,
                  title: "Plain Language Recommendations",
                  description: "No jargon—just clear next steps based on your actual situation and risk level."
                },
                {
                  icon: Sparkles,
                  title: "SCALE Effect Alignment",
                  description: "Understand how your compliance connects to the proven SCALE Effect Blueprint framework."
                }
              ].map((item, index) => (
                <Card 
                  key={index} 
                  className="text-center p-6 opacity-0 animate-fade-up hover:shadow-lg transition-shadow"
                  style={{ animationDelay: `${index * 100}ms`, animationFillMode: "forwards" }}
                >
                  <CardContent className="pt-6">
                    <div className="w-14 h-14 rounded-xl bg-accent/10 flex items-center justify-center mx-auto mb-4">
                      <item.icon className="w-7 h-7 text-accent" />
                    </div>
                    <h3 className="text-xl font-semibold text-foreground mb-2">{item.title}</h3>
                    <p className="text-muted-foreground">{item.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* SCALE Framework Section */}
        <section id="scale-framework" className="py-16 md:py-24 bg-muted/50">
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
              {domains.map((domain, index) => {
                const Icon = iconMap[domain.scaleKey];
                return (
                  <Card 
                    key={domain.id} 
                    className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 opacity-0 animate-fade-up overflow-hidden"
                    style={{ animationDelay: `${index * 100}ms`, animationFillMode: "forwards" }}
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
          </div>
        </section>

        {/* Core Values Section */}
        <CoreValuesSection />

        {/* CTA Section */}
        <section className="py-16 md:py-24 bg-background">
          <div className="container px-4">
            <Card className="max-w-4xl mx-auto overflow-hidden">
              <div className="grid md:grid-cols-2">
                <div className="bg-gradient-hero p-8 md:p-12 flex flex-col justify-center">
                  <h3 className="text-2xl md:text-3xl font-display font-bold text-primary-foreground mb-4">
                    Ready to Know Where You Stand?
                  </h3>
                  <p className="text-primary-foreground/80 mb-6">
                    The Compliance Snapshot takes just 5-10 minutes. You&apos;ll get immediate results 
                    with clear recommendations for every domain.
                  </p>
                  <Link to="/assessment">
                    <Button variant="hero" size="lg" className="w-full sm:w-auto group">
                      Take the Snapshot
                      <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                    </Button>
                  </Link>
                </div>
                
                <div className="p-8 md:p-12 bg-card">
                  <h4 className="font-semibold text-foreground mb-4">Also explore:</h4>
                  <ul className="space-y-4">
                    <li>
                      <a 
                        href="#persona-assessment" 
                        className="flex items-start gap-3 group"
                      >
                        <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0 group-hover:bg-accent transition-colors">
                          <Compass className="w-5 h-5 text-accent group-hover:text-accent-foreground" />
                        </div>
                        <div>
                          <span className="font-semibold text-foreground group-hover:text-accent transition-colors">
                            5 Persona Types Assessment
                          </span>
                          <p className="text-sm text-muted-foreground">
                            Discover your leadership architecture for growth
                          </p>
                        </div>
                      </a>
                    </li>
                    <li>
                      <a 
                        href="https://www.focusdrivencompliance.com" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-start gap-3 group"
                      >
                        <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0 group-hover:bg-accent transition-colors">
                          <Users className="w-5 h-5 text-accent group-hover:text-accent-foreground" />
                        </div>
                        <div>
                          <span className="font-semibold text-foreground group-hover:text-accent transition-colors">
                            Work With Our Advisors
                          </span>
                          <p className="text-sm text-muted-foreground">
                            Get hands-on compliance support from experts
                          </p>
                        </div>
                      </a>
                    </li>
                  </ul>
                </div>
              </div>
            </Card>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
}
