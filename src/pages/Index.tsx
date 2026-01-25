import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CombinedSocialProof } from "@/components/CombinedSocialProof";
import { FAQSection } from "@/components/FAQSection";
import { ContactSection } from "@/components/ContactSection";
import { StickyCTABar } from "@/components/StickyCTABar";
import { FreeToolsSection } from "@/components/FreeToolsSection";
import { GettingStartedRoadmap } from "@/components/GettingStartedRoadmap";
import { PageSEOConfig, FAQSchema } from "@/components/seo/PageSEO";
import { ProductSchema } from "@/components/seo/StructuredData";
import { HomeTTSInstructions } from "@/components/HomeTTSInstructions";
import { WelcomeModal } from "@/components/WelcomeModal";
import { 
  Shield, 
  CheckCircle2, 
  ArrowRight, 
  Play,
  Star,
  Sparkles,
  Zap,
  Clock,
  Users,
  TrendingUp,
} from "lucide-react";
import { motion } from "framer-motion";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.5 }
  }
};

export default function Index() {
  const homeFaqs = [
    { question: "What is the SCALE Effect framework?", answer: "SCALE stands for Structure, Compliance, Accountability, Leadership, and Excellence - five key domains for Ohio DODD agency compliance." },
    { question: "How does the Compliance Snapshot work?", answer: "Our free assessment evaluates your agency across 5 compliance domains and provides a traffic-light status with actionable recommendations." },
    { question: "Is my data secure?", answer: "Yes, all data is encrypted and stored securely. We follow industry best practices for data protection." },
  ];

  const features = [
    {
      icon: Shield,
      title: "Traffic Light Dashboard",
      description: "Instantly see which areas are green, yellow, or red",
      color: "from-traffic-green to-green-400"
    },
    {
      icon: CheckCircle2,
      title: "Plain Language Recommendations",
      description: "No jargon—just clear, actionable next steps",
      color: "from-primary to-blue-400"
    },
    {
      icon: Sparkles,
      title: "SCALE Effect Alignment",
      description: "Understand how your compliance connects to our proven framework",
      color: "from-accent to-primary"
    }
  ];

  const quickStats = [
    { icon: Zap, value: "5 min", label: "Quick assessment" },
    { icon: Users, value: "500+", label: "Agencies trust us" },
    { icon: TrendingUp, value: "98%", label: "Satisfaction rate" },
    { icon: Clock, value: "10+", label: "Hours saved weekly" }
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
      
      {/* Welcome Modal for new users */}
      <WelcomeModal />
      
      {/* Demo Mode TTS Instructions with autoplay */}
      <HomeTTSInstructions autoPlay={true} />
      
      <main className="flex-1">
        {/* Hero Section - Enhanced with animations */}
        <section className="relative overflow-hidden bg-background py-20 md:py-32 lg:py-40">
          {/* Subtle animated background elements - using muted colors */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <motion.div 
              className="absolute -top-40 -right-40 w-96 h-96 bg-primary/10 rounded-full blur-3xl"
              animate={{ 
                scale: [1, 1.2, 1],
                opacity: [0.15, 0.25, 0.15] 
              }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div 
              className="absolute -bottom-40 -left-40 w-96 h-96 bg-muted/20 rounded-full blur-3xl"
              animate={{ 
                scale: [1.2, 1, 1.2],
                opacity: [0.1, 0.2, 0.1] 
              }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            />
            {/* Floating particles */}
            <motion.div 
              className="absolute top-1/4 left-1/4 w-2 h-2 bg-accent rounded-full"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
            />
            <motion.div 
              className="absolute top-1/3 right-1/3 w-3 h-3 bg-primary-foreground/40 rounded-full"
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, delay: 1 }}
            />
          </div>
          
          <div className="container relative z-10 px-4">
            <motion.div 
              className="max-w-4xl mx-auto text-center"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {/* Trust Badge */}
              <motion.div variants={itemVariants}>
                <Badge 
                  variant="secondary" 
                  className="inline-flex items-center gap-2 bg-primary-foreground/10 border border-primary-foreground/20 text-primary-foreground px-4 py-2 text-sm mb-6"
                >
                  <div className="flex items-center gap-0.5">
                    {[1,2,3,4,5].map((i) => (
                      <Star key={i} className="w-3 h-3 fill-accent text-accent" />
                    ))}
                  </div>
                  <span className="font-medium">Trusted by 500+ Ohio Agencies</span>
                </Badge>
              </motion.div>
              
              {/* App Name */}
              <motion.div variants={itemVariants} className="mb-4">
                <h2 className="text-lg md:text-xl font-semibold text-accent tracking-wide">
                  Focused Driven Compliance Compass App™
                </h2>
              </motion.div>
              
              {/* Main Headline */}
              <motion.h1 
                variants={itemVariants}
                className="text-4xl md:text-5xl lg:text-7xl font-display font-bold text-primary-foreground mb-6 leading-tight"
              >
                Stay Audit-Ready
                <span className="block mt-2 text-gradient-gold">Without the Guesswork</span>
              </motion.h1>
              
              {/* Tagline */}
              <motion.p 
                variants={itemVariants}
                className="text-lg md:text-xl lg:text-2xl text-primary-foreground/80 mb-10 max-w-2xl mx-auto leading-relaxed"
              >
                <span className="text-accent font-semibold">The Compliance Operating System</span> for Ohio DODD Providers. 
                Get your free Compliance Snapshot in just 5 minutes.
              </motion.p>
              
              {/* CTAs */}
              <motion.div 
                variants={itemVariants}
                className="flex flex-col sm:flex-row gap-4 justify-center mb-8"
              >
                <Link to="/snapshot">
                  <Button 
                    variant="hero" 
                    size="xl" 
                    className="w-full sm:w-auto group shadow-xl hover:shadow-2xl transition-all duration-300"
                  >
                    <Play className="w-5 h-5 mr-2" />
                    Start Free Snapshot
                    <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" />
                  </Button>
                </Link>
                <Link to="/auth">
                  <Button 
                    variant="heroOutline" 
                    size="lg" 
                    className="w-full sm:w-auto"
                  >
                    Sign In
                  </Button>
                </Link>
              </motion.div>

              {/* Quick Stats Bar */}
              <motion.div 
                variants={itemVariants}
                className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto mt-12"
              >
                {quickStats.map((stat, idx) => (
                  <div 
                    key={idx}
                    className="flex flex-col items-center p-3 rounded-lg bg-primary-foreground/5 border border-primary-foreground/10"
                  >
                    <stat.icon className="w-5 h-5 text-accent mb-1" />
                    <span className="text-xl font-bold text-primary-foreground">{stat.value}</span>
                    <span className="text-xs text-primary-foreground/60">{stat.label}</span>
                  </div>
                ))}
              </motion.div>

              {/* Learn More Link */}
              <motion.div variants={itemVariants} className="mt-8">
                <Link 
                  to="/how-it-works" 
                  className="inline-flex items-center gap-2 text-sm text-primary-foreground/70 hover:text-primary-foreground transition-colors group"
                >
                  <span>Learn about the SCALE Effect Blueprint</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </motion.div>
            </motion.div>
          </div>

          {/* Wave divider */}
          <div className="absolute bottom-0 left-0 right-0">
            <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
              <path 
                d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" 
                className="fill-background"
              />
            </svg>
          </div>
        </section>

        {/* Getting Started Roadmap */}
        <GettingStartedRoadmap />

        {/* What You'll Get Section - Enhanced Cards */}
        <section className="py-16 md:py-24 bg-background">
          <div className="container px-4">
            <motion.div 
              className="text-center mb-12"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <Badge variant="outline" className="mb-4 px-4 py-1">
                <Sparkles className="w-3 h-3 mr-2" />
                Free Assessment
              </Badge>
              <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
                What You'll Get
              </h2>
              <p className="text-lg text-muted-foreground max-w-xl mx-auto">
                A quick assessment with real results, not just another survey
              </p>
            </motion.div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {features.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <Card className="relative overflow-hidden group hover:shadow-xl transition-all duration-300 border-border/50 h-full">
                    {/* Gradient accent line */}
                    <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${item.color}`} />
                    
                    <CardContent className="pt-8 pb-6 px-6 text-center">
                      <motion.div 
                        className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center mx-auto mb-5 shadow-lg`}
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        transition={{ type: "spring", stiffness: 400 }}
                      >
                        <item.icon className="w-7 h-7 text-white" />
                      </motion.div>
                      <h3 className="text-xl font-display font-semibold text-foreground mb-3">
                        {item.title}
                      </h3>
                      <p className="text-muted-foreground leading-relaxed">
                        {item.description}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* CTA below cards */}
            <motion.div 
              className="text-center mt-12"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <Link to="/snapshot">
                <Button size="lg" className="gap-2 shadow-lg">
                  <Play className="w-4 h-4" />
                  Start Your Free Snapshot
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </motion.div>
          </div>
        </section>

        {/* Free Tools Section */}
        <FreeToolsSection />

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
