import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowRight, 
  ClipboardCheck, 
  Clock, 
  Shield, 
  CheckCircle,
  Star,
  AlertTriangle,
} from "lucide-react";
import { motion } from "framer-motion";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { useUTMParams } from "@/hooks/useUTMParams";
import { useABTest, EXPERIMENTS } from "@/hooks/useABTest";
import { useAuth } from "@/hooks/useAuth";
import { EmailLeadCapture } from "@/components/EmailLeadCapture";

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

// Hero copy variants for A/B testing
const heroVariants = {
  control: {
    headline: "See Where Your Agency Stands",
    subheadline: "Get a free compliance assessment in just 5 minutes",
  },
  urgency: {
    headline: "Your Next Survey Could Be Tomorrow",
    subheadline: "Find compliance gaps before surveyors do — free 5-minute check",
  },
  benefit: {
    headline: "Join 500+ Agencies Who Pass DODD Audits",
    subheadline: "Discover your compliance score and get actionable fixes instantly",
  },
};

export default function AdLandingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { utmParams } = useUTMParams();
  const { variant, trackConversion } = useABTest(EXPERIMENTS.HERO_COPY);
  
  const heroCopy = heroVariants[variant as keyof typeof heroVariants] || heroVariants.control;

  // Redirect logged-in users to dashboard
  useEffect(() => {
    if (user) {
      navigate("/");
    }
  }, [user, navigate]);

  const handleSnapshotClick = async () => {
    await trackConversion("snapshot_start");
  };

  const benefits = [
    { icon: Clock, text: "Takes only 5 minutes" },
    { icon: Shield, text: "No account required" },
    { icon: CheckCircle, text: "Instant results" },
  ];

  const painPoints = [
    { icon: AlertTriangle, text: "Surprise survey anxiety" },
    { icon: AlertTriangle, text: "Unclear compliance gaps" },
    { icon: AlertTriangle, text: "Time-consuming manual tracking" },
  ];

  const stats = [
    { value: "500+", label: "Agencies Trust Us" },
    { value: "5 min", label: "To Get Your Score" },
    { value: "Free", label: "No Credit Card" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <PageSEOConfig page="homePaid" />
      
      {/* Minimal Header */}
      <header className="border-b border-border/50 bg-background/95 backdrop-blur-sm sticky top-0 z-50">
        <div className="container px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center">
              <ClipboardCheck className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display font-semibold text-foreground">Compliance Compass</span>
          </Link>
          <Link to="/">
            <Button variant="ghost" size="sm">
              Already have an account? Sign in
            </Button>
          </Link>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden py-16 md:py-24">
          {/* Background gradient */}
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-background to-background" />
          
          <div className="container relative z-10 px-4">
            <motion.div 
              className="max-w-3xl mx-auto text-center"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {/* Trust Badge */}
              <motion.div variants={itemVariants} className="mb-6">
                <Badge 
                  variant="outline" 
                  className="px-4 py-2 text-sm border-accent/50 bg-accent/10"
                >
                  <div className="flex items-center gap-1">
                    {[1,2,3,4,5].map((i) => (
                      <Star key={i} className="w-3 h-3 fill-accent text-accent" />
                    ))}
                  </div>
                  <span className="ml-2 font-medium">Trusted by Ohio DODD Agencies</span>
                </Badge>
              </motion.div>
              
              {/* Main Headline - A/B tested */}
              <motion.h1 
                variants={itemVariants}
                className="text-4xl md:text-5xl lg:text-6xl font-display font-bold text-foreground mb-6 leading-tight"
              >
                {heroCopy.headline}
              </motion.h1>
              
              {/* Subheadline - A/B tested */}
              <motion.p 
                variants={itemVariants}
                className="text-xl md:text-2xl text-muted-foreground mb-10 max-w-2xl mx-auto"
              >
                {heroCopy.subheadline}
              </motion.p>

              {/* Primary CTA */}
              <motion.div variants={itemVariants} className="mb-8">
                <Link to="/snapshot" onClick={handleSnapshotClick}>
                  <Button 
                    size="lg" 
                    className="gap-3 text-lg px-8 py-6 bg-accent hover:bg-accent/90 text-accent-foreground font-semibold shadow-xl"
                  >
                    <ClipboardCheck className="w-5 h-5" />
                    Start Free Snapshot
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                </Link>
              </motion.div>

              {/* Benefits Row */}
              <motion.div 
                variants={itemVariants}
                className="flex flex-wrap justify-center gap-6 mb-12"
              >
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center gap-2 text-muted-foreground">
                    <benefit.icon className="w-5 h-5 text-accent" />
                    <span className="font-medium">{benefit.text}</span>
                  </div>
                ))}
              </motion.div>

              {/* Stats */}
              <motion.div 
                variants={itemVariants}
                className="grid grid-cols-3 gap-4 max-w-md mx-auto"
              >
                {stats.map((stat, idx) => (
                  <div 
                    key={idx}
                    className="text-center p-4 rounded-lg bg-muted/50 border border-border/50"
                  >
                    <span className="text-2xl font-bold text-foreground">{stat.value}</span>
                    <span className="block text-sm text-muted-foreground">{stat.label}</span>
                  </div>
                ))}
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Email Lead Capture Section */}
        <section className="py-12 bg-background">
          <div className="container px-4">
            <motion.div 
              className="max-w-xl mx-auto"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <EmailLeadCapture source="ad_lander_hero" />
            </motion.div>
          </div>
        </section>

        {/* Pain Points Section */}
        <section className="py-16 bg-muted/30">
          <div className="container px-4">
            <div className="max-w-3xl mx-auto">
              <motion.div 
                className="text-center mb-10"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-4">
                  Sound Familiar?
                </h2>
              </motion.div>
              
              <div className="grid md:grid-cols-3 gap-6">
                {painPoints.map((point, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="border-destructive/20 bg-destructive/5">
                      <CardContent className="p-6 text-center">
                        <point.icon className="w-8 h-8 text-destructive mx-auto mb-3" />
                        <p className="font-medium text-foreground">{point.text}</p>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
              
              <motion.div 
                className="text-center mt-10"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
              >
                <p className="text-lg text-muted-foreground mb-6">
                  Our free Snapshot shows you exactly where you stand in <strong>5 minutes</strong>.
                </p>
                <Link to="/snapshot" onClick={handleSnapshotClick}>
                  <Button size="lg" className="gap-2">
                    Get Your Free Score
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Social Proof */}
        <section className="py-16 bg-background">
          <div className="container px-4">
            <motion.div 
              className="max-w-2xl mx-auto"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <Card className="border-accent/30 bg-accent/5">
                <CardContent className="p-8 text-center">
                  <div className="flex justify-center gap-1 mb-4">
                    {[1,2,3,4,5].map((i) => (
                      <Star key={i} className="w-5 h-5 fill-accent text-accent" />
                    ))}
                  </div>
                  <blockquote className="text-xl italic text-foreground mb-4">
                    "This platform saved us 10+ hours weekly on compliance tracking. 
                    Our last survey was citation-free!"
                  </blockquote>
                  <p className="text-muted-foreground font-medium">
                    — Sarah M., Agency Director
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-16 bg-primary text-primary-foreground">
          <div className="container px-4">
            <motion.div 
              className="max-w-2xl mx-auto text-center"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
                Ready to See Your Score?
              </h2>
              <p className="text-xl text-primary-foreground/80 mb-8">
                Join 500+ Ohio agencies who've taken control of their compliance
              </p>
              <Link to="/snapshot" onClick={handleSnapshotClick}>
                <Button 
                  size="lg" 
                  variant="secondary"
                  className="gap-3 text-lg px-8 py-6 font-semibold"
                >
                  <ClipboardCheck className="w-5 h-5" />
                  Start Free Snapshot Now
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <p className="text-sm text-primary-foreground/60 mt-4">
                Free • No signup required • Results in 5 minutes
              </p>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer className="py-8 border-t border-border/50 bg-background">
        <div className="container px-4 text-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Focused Driven Compliance Advisors, LLC. All rights reserved.
          </p>
          <div className="flex justify-center gap-4 mt-2">
            <Link to="/privacy" className="text-sm text-muted-foreground hover:text-foreground">
              Privacy
            </Link>
            <Link to="/terms" className="text-sm text-muted-foreground hover:text-foreground">
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}