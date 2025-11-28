import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CoreValuesSection } from "@/components/CoreValuesSection";
import { 
  ClipboardCheck, 
  LayoutDashboard, 
  BookOpen, 
  ArrowRight,
  Building2,
  Target,
  Shield,
  Lightbulb,
  Zap
} from "lucide-react";
import ideaEvaluatorHero from "@/assets/idea-evaluator-hero.png";

export default function HomePage() {
  // Check if there's a saved snapshot
  const hasSnapshot = !!localStorage.getItem("complianceResults");

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="bg-gradient-hero text-primary-foreground py-20 px-4">
          <div className="container mx-auto max-w-4xl text-center">
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold mb-6 animate-fade-up">
              Focused Driven Compliance Snapshot
            </h1>
            <p className="text-lg md:text-xl text-primary-foreground/90 max-w-2xl mx-auto mb-8 animate-fade-up stagger-1">
              Built for Ohio DODD agency owners and Directors of Operations who want an honest, 
              no-pressure check-in on their compliance readiness.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-up stagger-2">
              <Button 
                asChild 
                size="lg" 
                className="bg-accent text-accent-foreground hover:bg-accent/90 shadow-gold text-lg px-8"
              >
                <Link to="/snapshot">
                  <ClipboardCheck className="mr-2 h-5 w-5" />
                  Start Compliance Snapshot
                </Link>
              </Button>
              
              <Button 
                asChild 
                size="lg" 
                variant="outline"
                disabled={!hasSnapshot}
                className={`border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 text-lg px-8 ${
                  !hasSnapshot ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                <Link to={hasSnapshot ? "/dashboard" : "#"}>
                  <LayoutDashboard className="mr-2 h-5 w-5" />
                  View My Last Snapshot
                </Link>
              </Button>
            </div>
            
            {!hasSnapshot && (
              <p className="text-sm text-primary-foreground/60 mt-4 animate-fade-up stagger-3">
                Complete your first snapshot to view your dashboard
              </p>
            )}
          </div>
        </section>

        {/* Who This Is For */}
        <section className="py-16 px-4 bg-secondary">
          <div className="container mx-auto max-w-5xl">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-center text-foreground mb-4">
              Who Is This For?
            </h2>
            <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
              This tool is designed specifically for Ohio DODD agency leaders who want clarity—not fear—about their compliance standing.
            </p>
            
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="bg-card border-border hover:shadow-lg transition-shadow">
                <CardContent className="pt-6 text-center">
                  <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <Building2 className="h-7 w-7 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg text-foreground mb-2">Agency Owners</h3>
                  <p className="text-muted-foreground text-sm">
                    Get a clear picture of where your agency stands before the next survey.
                  </p>
                </CardContent>
              </Card>
              
              <Card className="bg-card border-border hover:shadow-lg transition-shadow">
                <CardContent className="pt-6 text-center">
                  <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <Target className="h-7 w-7 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg text-foreground mb-2">Directors of Operations</h3>
                  <p className="text-muted-foreground text-sm">
                    Identify operational gaps and prioritize what to fix first.
                  </p>
                </CardContent>
              </Card>
              
              <Card className="bg-card border-border hover:shadow-lg transition-shadow">
                <CardContent className="pt-6 text-center">
                  <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <Shield className="h-7 w-7 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg text-foreground mb-2">Compliance Teams</h3>
                  <p className="text-muted-foreground text-sm">
                    Use this as a conversation starter, not a formal audit.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* SCALE Effect Info Box */}
        <section className="py-16 px-4">
          <div className="container mx-auto max-w-4xl">
            <Card className="bg-gradient-to-br from-card to-secondary border-accent/30 overflow-hidden">
              <CardContent className="p-8 md:p-10">
                <div className="flex flex-col md:flex-row gap-8 items-center">
                  <div className="flex-shrink-0">
                    <div className="w-24 h-24 rounded-full bg-accent/20 flex items-center justify-center">
                      <BookOpen className="h-12 w-12 text-accent" />
                    </div>
                  </div>
                  <div className="flex-grow text-center md:text-left">
                    <h3 className="font-display text-2xl font-bold text-foreground mb-3">
                      The SCALE Effect Blueprint
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      This snapshot is based on the <strong>SCALE Effect Blueprint</strong>—a framework 
                      that organizes compliance into five key domains: Structure, Compliance, Accountability, 
                      Leadership, and Excellence. Each domain is assessed with a simple traffic light system 
                      to help you see where you're strong and where you might need support.
                    </p>
                    <Button 
                      asChild 
                      variant="outline" 
                      className="border-accent text-accent hover:bg-accent/10"
                    >
                      <a 
                        href="https://focuseddrivencompliance.com" 
                        target="_blank" 
                        rel="noopener noreferrer"
                      >
                        Learn More About SCALE
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </a>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Idea Evaluator Section */}
        <section className="py-16 px-4 bg-muted/50">
          <div className="container mx-auto max-w-5xl">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div className="order-2 md:order-1">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/20 text-accent text-sm font-medium mb-4">
                  <Zap className="h-4 w-4" />
                  NEW TOOL
                </div>
                <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
                  Evaluating a New Idea?
                </h2>
                <p className="text-muted-foreground mb-6">
                  Thinking about launching a new service, hiring for a new role, or expanding your program? 
                  Our AI-powered <strong>Idea Evaluator</strong> scores your idea across compliance risk, 
                  financial potential, and operational complexity—so you know before you leap.
                </p>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-[hsl(var(--traffic-green))]/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-[hsl(var(--traffic-green))]">✓</span>
                    </div>
                    <span className="text-muted-foreground">Get a color-coded risk assessment</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-[hsl(var(--traffic-yellow))]/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-[hsl(var(--traffic-yellow))]">!</span>
                    </div>
                    <span className="text-muted-foreground">Discover "gotchas" you might miss</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-primary">→</span>
                    </div>
                    <span className="text-muted-foreground">Get a clear next step recommendation</span>
                  </li>
                </ul>
                <Button 
                  asChild 
                  size="lg"
                  className="bg-accent text-accent-foreground hover:bg-accent/90 shadow-gold"
                >
                  <Link to="/evaluate">
                    <Lightbulb className="mr-2 h-5 w-5" />
                    Evaluate My Idea
                  </Link>
                </Button>
              </div>
              <div className="order-1 md:order-2">
                <div className="relative rounded-2xl overflow-hidden shadow-xl">
                  <img 
                    src={ideaEvaluatorHero} 
                    alt="Business growth and compliance success illustration" 
                    className="w-full h-auto"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/20 to-transparent" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Core Values Section */}
        <CoreValuesSection />

        {/* CTA Section */}
        <section className="py-16 px-4 bg-primary text-primary-foreground">
          <div className="container mx-auto max-w-3xl text-center">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
              Ready to See Where You Stand?
            </h2>
            <p className="text-primary-foreground/80 mb-8 text-lg">
              The snapshot takes about 10 minutes. Your answers stay on your device. 
              No judgment—just clarity.
            </p>
            <Button 
              asChild 
              size="lg" 
              className="bg-accent text-accent-foreground hover:bg-accent/90 shadow-gold text-lg px-10"
            >
              <Link to="/snapshot">
                Start My Compliance Snapshot
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
