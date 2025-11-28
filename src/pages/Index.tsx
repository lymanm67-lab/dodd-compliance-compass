import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CoreValuesSection } from "@/components/CoreValuesSection";
import { BenefitsSection } from "@/components/BenefitsSection";
import { SocialProofSection } from "@/components/SocialProofSection";
import { ShareDialog } from "@/components/ShareDialog";
import { domains } from "@/complianceContent";
import { ConsultationForm } from "@/components/ConsultationForm";
import { FeatureTour, useFeatureTour } from "@/components/FeatureTour";
import { 
  Shield, 
  CheckCircle2, 
  ArrowRight, 
  Building2, 
  Users, 
  Compass, 
  Award,
  Sparkles,
  Share2,
  Play,
  Star,
  Calendar,
  CalendarDays,
  Target,
  GraduationCap,
  FolderOpen,
  FileText
} from "lucide-react";

const iconMap = {
  Structure: Building2,
  Compliance: Shield,
  Accountability: Users,
  Leadership: Compass,
  Excellence: Award,
};

export default function Index() {
  const { showTour, startTour, endTour } = useFeatureTour();
  
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      {showTour && <FeatureTour onComplete={endTour} onSkip={endTour} />}
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-hero py-20 md:py-32">
          {/* Decorative elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-40 -right-40 w-80 h-80 bg-accent/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-accent/10 rounded-full blur-3xl" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/5 rounded-full blur-3xl" />
          </div>
          
          <div className="container relative z-10 px-4">
            <div className="max-w-4xl mx-auto text-center">
              {/* Social Proof Badge */}
              <div className="inline-flex items-center gap-3 bg-primary-foreground/10 border border-primary-foreground/20 rounded-full px-4 py-2 mb-6 animate-fade-up">
                <div className="flex -space-x-2">
                  {[1,2,3,4].map((i) => (
                    <div key={i} className="w-6 h-6 rounded-full bg-accent/80 border-2 border-primary flex items-center justify-center">
                      <span className="text-[10px] font-bold text-navy">{i}</span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  {[1,2,3,4,5].map((i) => (
                    <Star key={i} className="w-3 h-3 fill-accent text-accent" />
                  ))}
                </div>
                <span className="text-sm font-medium text-primary-foreground">
                  Trusted by 500+ Ohio Agencies
                </span>
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold text-primary-foreground mb-6 animate-fade-up stagger-1">
                Stay Audit-Ready
                <span className="block text-gradient-gold">Without the Guesswork</span>
              </h1>
              
              <p className="text-lg md:text-xl text-primary-foreground/80 mb-8 animate-fade-up stagger-2 max-w-2xl mx-auto">
                The #1 compliance management platform for Ohio DODD agencies. 
                Get your Compliance Snapshot in 5 minutes and know exactly where you stand.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-up stagger-3">
                <Link to="/snapshot">
                  <Button variant="hero" size="xl" className="w-full sm:w-auto group">
                    <Play className="w-5 h-5 mr-2" />
                    Start Free Snapshot
                    <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" />
                  </Button>
                </Link>
                <ConsultationForm variant="hero" />
              </div>
              
              <div className="mt-4 flex flex-col sm:flex-row gap-3 justify-center animate-fade-up stagger-4">
                <a href="#scale-framework">
                  <Button variant="heroOutline" size="lg" className="gap-2">
                    Learn About SCALE
                  </Button>
                </a>
                <Button 
                  variant="heroOutline" 
                  size="lg" 
                  className="gap-2"
                  onClick={startTour}
                >
                  <Play className="w-4 h-4" />
                  Feature Tour
                </Button>
              </div>

              {/* Share CTA */}
              <div className="mt-8 flex items-center justify-center gap-4 animate-fade-up stagger-4">
                <span className="text-sm text-primary-foreground/60">Love this tool?</span>
                <ShareDialog 
                  title="Focused Driven Compliance"
                  description="Stay audit-ready with the Focused Driven Compliance app - the #1 platform for Ohio DODD agencies!"
                  trigger={
                    <Button variant="ghost" size="sm" className="text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10 gap-2">
                      <Share2 className="w-4 h-4" />
                      Share with a colleague
                    </Button>
                  }
                />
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

        {/* Benefits Section */}
        <BenefitsSection />

        {/* Explore Features Section */}
        <section className="py-16 bg-muted/30">
          <div className="container px-4">
            <div className="text-center mb-10">
              <span className="text-accent font-semibold text-sm uppercase tracking-wider">
                Explore the Platform
              </span>
              <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mt-2 mb-4">
                Powerful Tools at Your Fingertips
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Everything you need to manage compliance in one place
              </p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 max-w-5xl mx-auto">
              {[
                { icon: CalendarDays, label: "Calendar", desc: "Track deadlines", link: "/calendar", color: "text-blue-500", bg: "bg-blue-500/10" },
                { icon: Target, label: "I WILL", desc: "Set goals", link: "/leader-clarity", color: "text-purple-500", bg: "bg-purple-500/10" },
                { icon: GraduationCap, label: "Certifications", desc: "Staff training", link: "/certifications", color: "text-green-500", bg: "bg-green-500/10" },
                { icon: FolderOpen, label: "Documents", desc: "File vault", link: "/documents", color: "text-orange-500", bg: "bg-orange-500/10" },
                { icon: FileText, label: "POC Helper", desc: "Corrections", link: "/poc-helper", color: "text-red-500", bg: "bg-red-500/10" },
                { icon: Sparkles, label: "Demo", desc: "Try it out", link: "/demo-training", color: "text-accent", bg: "bg-accent/10" },
              ].map((item, index) => (
                <Link key={index} to={item.link} className="group">
                  <Card className="h-full transition-all hover:shadow-md hover:border-primary/50 hover:-translate-y-1">
                    <CardContent className="p-4 text-center">
                      <div className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform`}>
                        <item.icon className={`h-5 w-5 ${item.color}`} />
                      </div>
                      <h3 className="font-semibold text-foreground text-sm">{item.label}</h3>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
            
            <div className="text-center mt-8">
              <Button variant="outline" onClick={startTour} className="gap-2">
                <Play className="w-4 h-4" />
                Take Feature Tour
              </Button>
            </div>
          </div>
        </section>

        {/* Social Proof Section */}
        <SocialProofSection />

        {/* SCALE Framework Section */}
        <section id="scale-framework" className="py-16 md:py-24 bg-background">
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

        {/* CTA Section with Share */}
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
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Link to="/snapshot">
                      <Button variant="hero" size="lg" className="w-full sm:w-auto group">
                        Take the Snapshot
                        <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                      </Button>
                    </Link>
                    <ShareDialog 
                      title="Focused Driven Compliance"
                      description="Check out this amazing compliance tool for Ohio DODD agencies!"
                      trigger={
                        <Button variant="heroOutline" size="lg" className="w-full sm:w-auto gap-2">
                          <Share2 className="w-4 h-4" />
                          Share App
                        </Button>
                      }
                    />
                  </div>
                </div>
                
                <div className="p-8 md:p-12 bg-card">
                  <h4 className="font-semibold text-foreground mb-4">Also explore:</h4>
                  <ul className="space-y-4">
                    <li>
                      <Link 
                        to="/evaluate" 
                        className="flex items-start gap-3 group"
                      >
                        <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0 group-hover:bg-accent transition-colors">
                          <Sparkles className="w-5 h-5 text-accent group-hover:text-accent-foreground" />
                        </div>
                        <div>
                          <span className="font-semibold text-foreground group-hover:text-accent transition-colors">
                            AI Idea Evaluator
                          </span>
                          <p className="text-sm text-muted-foreground">
                            Score new ideas across compliance, finance, and operations
                          </p>
                        </div>
                      </Link>
                    </li>
                    <li>
                      <Link 
                        to="/certifications" 
                        className="flex items-start gap-3 group"
                      >
                        <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0 group-hover:bg-accent transition-colors">
                          <Award className="w-5 h-5 text-accent group-hover:text-accent-foreground" />
                        </div>
                        <div>
                          <span className="font-semibold text-foreground group-hover:text-accent transition-colors">
                            Certification Tracker
                          </span>
                          <p className="text-sm text-muted-foreground">
                            Never miss a staff certification renewal
                          </p>
                        </div>
                      </Link>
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
