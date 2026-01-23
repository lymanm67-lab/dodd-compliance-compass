import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CombinedSocialProof } from "@/components/CombinedSocialProof";
import { FAQSection } from "@/components/FAQSection";
import { ContactSection } from "@/components/ContactSection";
import { StickyCTABar } from "@/components/StickyCTABar";
import { PageSEOConfig, FAQSchema } from "@/components/seo/PageSEO";
import { ProductSchema } from "@/components/seo/StructuredData";
import { 
  Shield, 
  CheckCircle2, 
  ArrowRight, 
  Play,
  Star,
  Sparkles,
} from "lucide-react";

export default function Index() {
  const homeFaqs = [
    { question: "What is the SCALE Effect framework?", answer: "SCALE stands for Structure, Compliance, Accountability, Leadership, and Excellence - five key domains for Ohio DODD agency compliance." },
    { question: "How does the Compliance Snapshot work?", answer: "Our free assessment evaluates your agency across 5 compliance domains and provides a traffic-light status with actionable recommendations." },
    { question: "Is my data secure?", answer: "Yes, all data is encrypted and stored securely. We follow industry best practices for data protection." },
  ];
  
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PageSEOConfig page="home" />
      <ProductSchema 
        name="Compliance Compass App" 
        description="Stay audit-ready without the guesswork. The complete compliance management platform for Ohio DODD provider agencies."
      />
      <FAQSchema faqs={homeFaqs} />
      <Header />
      
      <main className="flex-1">
        {/* Hero Section - Simplified */}
        <section className="relative overflow-hidden bg-gradient-hero py-20 md:py-32">
          {/* Decorative elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-40 -right-40 w-80 h-80 bg-accent/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-accent/10 rounded-full blur-3xl" />
          </div>
          
          <div className="container relative z-10 px-4">
            <div className="max-w-3xl mx-auto text-center">
              {/* Social Proof Badge */}
              <div className="inline-flex items-center gap-3 bg-primary-foreground/10 border border-primary-foreground/20 rounded-full px-4 py-2 mb-6 animate-fade-up">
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
              
              {/* Simplified CTAs - Just 2 buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-up stagger-3">
                <Link to="/snapshot">
                  <Button variant="hero" size="xl" className="w-full sm:w-auto group">
                    <Play className="w-5 h-5 mr-2" />
                    Start Free Snapshot
                    <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" />
                  </Button>
                </Link>
                <Link to="/auth">
                  <Button variant="heroOutline" size="lg" className="w-full sm:w-auto">
                    Sign In
                  </Button>
                </Link>
              </div>

              {/* Quick link to How It Works */}
              <div className="mt-6 animate-fade-up stagger-4">
                <Link 
                  to="/how-it-works" 
                  className="text-sm text-primary-foreground/70 hover:text-primary-foreground underline underline-offset-4 transition-colors"
                >
                  Learn about the SCALE Effect Blueprint →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* What You'll Get Section */}
        <section className="py-16 md:py-20 bg-background">
          <div className="container px-4">
            <div className="text-center mb-10">
              <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-3">
                What You'll Get
              </h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                A quick assessment with real results, not just another survey
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              {[
                {
                  icon: Shield,
                  title: "Traffic Light Dashboard",
                  description: "See at a glance which compliance areas are green, yellow, or red."
                },
                {
                  icon: CheckCircle2,
                  title: "Plain Language Recommendations",
                  description: "No jargon—just clear next steps based on your situation."
                },
                {
                  icon: Sparkles,
                  title: "SCALE Effect Alignment",
                  description: "Understand how your compliance connects to our proven framework."
                }
              ].map((item, index) => (
                <Card 
                  key={index} 
                  className="text-center p-6 hover:shadow-lg transition-shadow border-border/50"
                >
                  <CardContent className="pt-4">
                    <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mx-auto mb-4">
                      <item.icon className="w-6 h-6 text-accent" />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Combined Social Proof + Benefits Section */}
        <CombinedSocialProof />

        {/* FAQ Section */}
        <FAQSection />

        {/* Contact Section */}
        <div data-section="contact">
          <ContactSection />
        </div>
      </main>

      <Footer />
      
      {/* Sticky CTA Bar */}
      <StickyCTABar />
    </div>
  );
}
