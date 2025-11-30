import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CoreValuesSection } from "@/components/CoreValuesSection";
import { FAQSection } from "@/components/FAQSection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { ComparisonSection } from "@/components/ComparisonSection";
import { SurveyResultsSection } from "@/components/SurveyResultsSection";
import { PricingSection } from "@/components/PricingSection";
import { ContactSection } from "@/components/ContactSection";
import { SEOHead } from "@/components/SEOHead";
import { ScrollAnimation, StaggerContainer, HoverScale } from "@/components/ScrollAnimation";
import { 
  ClipboardCheck, 
  LayoutDashboard, 
  BookOpen, 
  ArrowRight,
  Building2,
  Target,
  Shield,
  Lightbulb,
  Zap,
  AlertTriangle,
  DollarSign,
  Users,
  Moon,
  FileWarning,
  Award,
  GraduationCap,
  CheckCircle2,
  FileText,
  UserPlus
} from "lucide-react";
import ideaEvaluatorHero from "@/assets/idea-evaluator-hero.png";

export default function HomePage() {
  // Check if there's a saved snapshot
  const hasSnapshot = !!localStorage.getItem("complianceResults");

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEOHead 
        title="Ohio DODD Compliance Snapshot Tool"
        description="Stay audit-ready without the guesswork. Take our quick Compliance Snapshot to see where your Ohio DODD agency stands across key compliance domains."
        keywords="Ohio DODD, compliance snapshot, audit ready, DD agency compliance, developmental disabilities Ohio"
        url="/"
      />
      <Header />
      
      <main id="main-content" className="flex-grow" role="main">
        {/* Hero Section */}
        <section className="bg-gradient-hero text-primary-foreground py-20 px-4">
          <div className="container mx-auto max-w-4xl text-center">
            <ScrollAnimation variant="fadeUp">
              <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
                Focused Driven Compliance Snapshot
              </h1>
            </ScrollAnimation>
            <ScrollAnimation variant="fadeUp" delay={0.1}>
              <p className="text-lg md:text-xl text-primary-foreground/90 max-w-2xl mx-auto mb-8">
                Built for Ohio DODD agency owners and Directors of Operations who want an honest, 
                no-pressure check-in on their compliance readiness.
              </p>
            </ScrollAnimation>
            
            <ScrollAnimation variant="fadeUp" delay={0.2}>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <HoverScale>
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
                </HoverScale>
                
                <HoverScale>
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
                </HoverScale>
              </div>
            </ScrollAnimation>
            
            {!hasSnapshot && (
              <ScrollAnimation variant="fadeIn" delay={0.3}>
                <p className="text-sm text-primary-foreground/60 mt-4">
                  Complete your first snapshot to view your dashboard
                </p>
              </ScrollAnimation>
            )}
          </div>
        </section>

        {/* Benefits / Problem Section */}
        <section className="py-16 px-4 bg-destructive/5">
          <div className="container mx-auto max-w-5xl">
            <ScrollAnimation variant="fadeUp">
              <div className="text-center mb-12">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-destructive/10 text-destructive text-sm font-medium mb-4">
                  <AlertTriangle className="h-4 w-4" />
                  THE PROBLEM
                </div>
                <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
                  Are You Losing Sleep Over Compliance?
                </h2>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                  Many small- and medium-sized DODD agencies are struggling with training gaps, 
                  compliance issues, and staffing challenges—and it's costing them dearly.
                </p>
              </div>
            </ScrollAnimation>
            
            <StaggerContainer className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              <HoverScale>
                <Card className="bg-card border-destructive/20 hover:shadow-lg transition-shadow h-full">
                  <CardContent className="pt-6 text-center">
                    <div className="w-14 h-14 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
                      <DollarSign className="h-7 w-7 text-destructive" />
                    </div>
                    <h3 className="font-semibold text-lg text-foreground mb-2">Losing Money</h3>
                    <p className="text-muted-foreground text-sm">
                      Fines, penalties, and lost reimbursements from compliance failures add up fast.
                    </p>
                  </CardContent>
                </Card>
              </HoverScale>
              
              <HoverScale>
                <Card className="bg-card border-destructive/20 hover:shadow-lg transition-shadow h-full">
                  <CardContent className="pt-6 text-center">
                    <div className="w-14 h-14 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
                      <Users className="h-7 w-7 text-destructive" />
                    </div>
                    <h3 className="font-semibold text-lg text-foreground mb-2">Losing Clients</h3>
                    <p className="text-muted-foreground text-sm">
                      Service quality suffers when staff aren't properly trained and processes break down.
                    </p>
                  </CardContent>
                </Card>
              </HoverScale>
              
              <HoverScale>
                <Card className="bg-card border-destructive/20 hover:shadow-lg transition-shadow h-full">
                  <CardContent className="pt-6 text-center">
                    <div className="w-14 h-14 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
                      <Moon className="h-7 w-7 text-destructive" />
                    </div>
                    <h3 className="font-semibold text-lg text-foreground mb-2">Losing Sleep</h3>
                    <p className="text-muted-foreground text-sm">
                      The stress of an upcoming audit or unresolved citations keeps owners up at night.
                    </p>
                  </CardContent>
                </Card>
              </HoverScale>
              
              <HoverScale>
                <Card className="bg-card border-destructive/20 hover:shadow-lg transition-shadow h-full">
                  <CardContent className="pt-6 text-center">
                    <div className="w-14 h-14 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
                      <FileWarning className="h-7 w-7 text-destructive" />
                    </div>
                    <h3 className="font-semibold text-lg text-foreground mb-2">Losing Licenses</h3>
                    <p className="text-muted-foreground text-sm">
                      Repeated violations and poor compliance can result in suspension or closure.
                    </p>
                  </CardContent>
                </Card>
              </HoverScale>
            </StaggerContainer>

            <ScrollAnimation variant="scale">
              <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-accent/30">
                <CardContent className="p-8">
                  <h3 className="font-display text-2xl font-bold text-foreground mb-4 text-center">
                    How Our App Helps You Stay Audit-Ready
                  </h3>
                  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="flex flex-col items-center text-center">
                      <div className="w-12 h-12 rounded-full bg-[hsl(var(--traffic-green))]/20 flex items-center justify-center mb-3">
                        <ClipboardCheck className="h-6 w-6 text-[hsl(var(--traffic-green))]" />
                      </div>
                      <h4 className="font-semibold text-foreground mb-1">Review Countdown</h4>
                      <p className="text-sm text-muted-foreground">Track days until your next review with a readiness score</p>
                    </div>
                    <div className="flex flex-col items-center text-center">
                      <div className="w-12 h-12 rounded-full bg-[hsl(var(--traffic-green))]/20 flex items-center justify-center mb-3">
                        <GraduationCap className="h-6 w-6 text-[hsl(var(--traffic-green))]" />
                      </div>
                      <h4 className="font-semibold text-foreground mb-1">Training Tracker</h4>
                      <p className="text-sm text-muted-foreground">Monitor staff certifications and training completion</p>
                    </div>
                    <div className="flex flex-col items-center text-center">
                      <div className="w-12 h-12 rounded-full bg-[hsl(var(--traffic-green))]/20 flex items-center justify-center mb-3">
                        <FileText className="h-6 w-6 text-[hsl(var(--traffic-green))]" />
                      </div>
                      <h4 className="font-semibold text-foreground mb-1">Document Vault</h4>
                      <p className="text-sm text-muted-foreground">Store policies, POCs, and training records securely</p>
                    </div>
                    <div className="flex flex-col items-center text-center">
                      <div className="w-12 h-12 rounded-full bg-[hsl(var(--traffic-green))]/20 flex items-center justify-center mb-3">
                        <CheckCircle2 className="h-6 w-6 text-[hsl(var(--traffic-green))]" />
                      </div>
                      <h4 className="font-semibold text-foreground mb-1">POC Helper</h4>
                      <p className="text-sm text-muted-foreground">Guided templates for Plans of Correction</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </ScrollAnimation>
          </div>
        </section>

        {/* Who This Is For */}
        <section className="py-16 px-4 bg-secondary">
          <div className="container mx-auto max-w-5xl">
            <ScrollAnimation variant="fadeUp">
              <h2 className="font-display text-3xl md:text-4xl font-bold text-center text-foreground mb-4">
                Who Is This For?
              </h2>
              <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
                This tool is designed specifically for Ohio DODD agency leaders who want clarity—not fear—about their compliance standing.
              </p>
            </ScrollAnimation>
            
            <StaggerContainer className="grid md:grid-cols-3 gap-6">
              <HoverScale>
                <Card className="bg-card border-border hover:shadow-lg transition-shadow h-full">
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
              </HoverScale>
              
              <HoverScale>
                <Card className="bg-card border-border hover:shadow-lg transition-shadow h-full">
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
              </HoverScale>
              
              <HoverScale>
                <Card className="bg-card border-border hover:shadow-lg transition-shadow h-full">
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
              </HoverScale>
            </StaggerContainer>
          </div>
        </section>

        {/* Comparison Section */}
        <ComparisonSection />

        {/* SCALE Effect Info Box */}
        <section className="py-16 px-4">
          <div className="container mx-auto max-w-4xl">
            <ScrollAnimation variant="slideRight">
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
                      <HoverScale>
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
                      </HoverScale>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </ScrollAnimation>
          </div>
        </section>

        {/* Staff Onboarding CTA */}
        <section className="py-16 px-4 bg-secondary">
          <div className="container mx-auto max-w-4xl">
            <ScrollAnimation variant="slideLeft">
              <Card className="bg-card border-primary/20 overflow-hidden">
                <CardContent className="p-8 md:p-10">
                  <div className="flex flex-col md:flex-row gap-8 items-center">
                    <div className="flex-shrink-0">
                      <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                        <UserPlus className="h-10 w-10 text-primary" />
                      </div>
                    </div>
                    <div className="flex-grow text-center md:text-left">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-3">
                        <Zap className="h-4 w-4" />
                        NEW FEATURE
                      </div>
                      <h3 className="font-display text-2xl font-bold text-foreground mb-3">
                        Staff Onboarding Workflow
                      </h3>
                      <p className="text-muted-foreground mb-4">
                        Never miss a step when onboarding new staff. Track background checks, training requirements, 
                        documentation, and orientation tasks all in one place. Export printable checklists for your files.
                      </p>
                      <HoverScale>
                        <Button asChild className="gap-2">
                          <Link to="/onboarding">
                            <UserPlus className="h-4 w-4" />
                            Start Onboarding Workflow
                          </Link>
                        </Button>
                      </HoverScale>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </ScrollAnimation>
          </div>
        </section>

        {/* Idea Evaluator Section */}
        <section className="py-16 px-4 bg-muted/50">
          <div className="container mx-auto max-w-5xl">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <ScrollAnimation variant="slideLeft" className="order-2 md:order-1">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/20 text-accent text-sm font-medium mb-4">
                  <Zap className="h-4 w-4" />
                  AI-POWERED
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
                <HoverScale>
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
                </HoverScale>
              </ScrollAnimation>
              <ScrollAnimation variant="slideRight" className="order-1 md:order-2">
                <div className="relative rounded-2xl overflow-hidden shadow-xl">
                  <img 
                    src={ideaEvaluatorHero} 
                    alt="Business growth and compliance success illustration" 
                    className="w-full h-auto"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/20 to-transparent" />
                </div>
              </ScrollAnimation>
            </div>
          </div>
        </section>

        {/* About / Founders Section */}
        <section className="py-16 px-4" id="about">
          <div className="container mx-auto max-w-5xl">
            <ScrollAnimation variant="fadeUp">
              <div className="text-center mb-12">
                <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
                  Meet the Founders
                </h2>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                  Focused Driven Compliance Advisors, LLC emerges as a paragon of excellence and integrity, 
                  serving the home healthcare, faith-based, and non-profit sectors.
                </p>
              </div>
            </ScrollAnimation>
            
            <StaggerContainer className="grid md:grid-cols-2 gap-8">
              <HoverScale>
                <Card className="bg-card border-border hover:shadow-lg transition-shadow h-full">
                  <CardContent className="pt-6">
                    <div className="flex flex-col items-center text-center mb-4">
                      <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                        <Award className="h-10 w-10 text-primary" />
                      </div>
                      <h3 className="font-display text-xl font-bold text-foreground">
                        Dr. Lyman Montgomery
                      </h3>
                      <p className="text-accent font-medium">Ph.D., MBA</p>
                    </div>
                    <p className="text-muted-foreground text-sm mb-4">
                      A multitasking and employee relations visionary, Dr. Montgomery is a distinguished DODD 
                      Compliance Advisor to provider agencies. His multifaceted achievements span business coaching, 
                      authoring bestselling books, and making a global impact beyond conventional coaching.
                    </p>
                    <div className="flex flex-wrap gap-2 justify-center">
                      <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">IPMA-SCP</span>
                      <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">CLRP</span>
                      <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">NPCM</span>
                      <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">LSSB</span>
                      <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">CM</span>
                    </div>
                  </CardContent>
                </Card>
              </HoverScale>
              
              <HoverScale>
                <Card className="bg-card border-border hover:shadow-lg transition-shadow h-full">
                  <CardContent className="pt-6">
                    <div className="flex flex-col items-center text-center mb-4">
                      <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                        <Award className="h-10 w-10 text-primary" />
                      </div>
                      <h3 className="font-display text-xl font-bold text-foreground">
                        Dr. Lillian Williams
                      </h3>
                      <p className="text-accent font-medium">D.H.A., MHHS</p>
                    </div>
                    <p className="text-muted-foreground text-sm mb-4">
                      Dr. Williams brings over 28 years of invaluable experience in non-profit healthcare operations 
                      and management. A strategic planner and operational innovator, her expertise encompasses 
                      strategic planning, operations management, program evaluation, and financial management.
                    </p>
                    <div className="flex flex-wrap gap-2 justify-center">
                      <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">Doctorate in Healthcare Admin</span>
                      <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">Lean Management</span>
                    </div>
                  </CardContent>
                </Card>
              </HoverScale>
            </StaggerContainer>

            <ScrollAnimation variant="scale" delay={0.2}>
              <Card className="mt-8 bg-gradient-to-br from-primary/5 to-accent/5 border-accent/30">
                <CardContent className="p-6">
                  <div className="grid md:grid-cols-3 gap-6 text-center">
                    <div>
                      <h4 className="font-semibold text-foreground mb-2">Core Services</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>Snapshot Compliance Audits</li>
                        <li>Compliance Preparation</li>
                        <li>Post-Audit POC Guidance</li>
                        <li>Staff Training & Development</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground mb-2">Core Competencies</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>Safety & Security</li>
                        <li>Transparency & Growth</li>
                        <li>Teamwork & Innovation</li>
                        <li>Excellence in Compliance</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground mb-2">Contact Us</h4>
                      <p className="text-sm text-muted-foreground">
                        info@focuseddrivencompliance.com<br />
                        833-233-2777<br />
                        <a href="https://www.focuseddrivencompliance.com" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                          www.focuseddrivencompliance.com
                        </a>
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </ScrollAnimation>
          </div>
        </section>

        {/* Core Values Section */}
        <CoreValuesSection />

        {/* Testimonials Section */}
        <TestimonialsSection />

        {/* Survey Results Section */}
        <SurveyResultsSection />

        {/* Pricing Section */}
        <PricingSection />

        {/* FAQ Section */}
        <FAQSection />

        {/* Contact Section */}
        <div data-section="contact">
          <ContactSection />
        </div>

        {/* CTA Section */}
        <section className="py-16 px-4 bg-primary text-primary-foreground">
          <div className="container mx-auto max-w-3xl text-center">
            <ScrollAnimation variant="fadeUp">
              <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
                Ready to See Where You Stand?
              </h2>
              <p className="text-primary-foreground/80 mb-8 text-lg">
                The snapshot takes about 10 minutes. Your answers stay on your device. 
                No judgment—just clarity.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <HoverScale>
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
                </HoverScale>
                <HoverScale>
                  <Button 
                    asChild 
                    size="lg" 
                    variant="outline"
                    className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 text-lg px-8"
                  >
                    <Link to="/dashboard">
                      <FileText className="mr-2 h-5 w-5" />
                      Generate Report
                    </Link>
                  </Button>
                </HoverScale>
              </div>
            </ScrollAnimation>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
