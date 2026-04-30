import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowRight, 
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
import { WebinarPromoCard } from "@/components/webinar/WebinarPromoCard";
import fdcLogo from "@/assets/fdc-logo.png";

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
      
      {/* Minimal Header with Logo */}
      <header className="border-b border-border/50 bg-gradient-to-r from-primary/10 via-background to-accent/10 backdrop-blur-sm sticky top-0 z-50">
        <div className="container px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <img 
              src={fdcLogo} 
              alt="Focused Driven Compliance" 
              className="h-12 w-auto object-contain"
            />
          </Link>
          <Link to="/">
            <Button variant="ghost" size="sm" className="hover:bg-accent/10 hover:text-accent transition-colors">
              Already have an account? Sign in
            </Button>
          </Link>
        </div>
      </header>

      <main>
        {/* Hero Section with vibrant gradients */}
        <section className="relative overflow-hidden py-16 md:py-24">
          {/* Multi-color background gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-accent/15" />
          <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-accent/30 to-transparent rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-primary/30 to-transparent rounded-full blur-3xl" />
          
          {/* Floating colored orbs */}
          <motion.div 
            className="absolute top-20 left-1/4 w-32 h-32 rounded-full bg-gradient-to-r from-emerald-500/20 to-teal-500/20 blur-2xl"
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.5, 0.8, 0.5],
            }}
            transition={{ duration: 4, repeat: Infinity }}
          />
          <motion.div 
            className="absolute bottom-32 right-1/4 w-40 h-40 rounded-full bg-gradient-to-r from-rose-500/20 to-orange-500/20 blur-2xl"
            animate={{ 
              scale: [1.2, 1, 1.2],
              opacity: [0.6, 0.4, 0.6],
            }}
            transition={{ duration: 5, repeat: Infinity }}
          />
          
          <div className="container relative z-10 px-4">
            <motion.div 
              className="max-w-3xl mx-auto text-center"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {/* Trust Badge with gradient */}
              <motion.div variants={itemVariants} className="mb-6">
                <Badge 
                  variant="outline" 
                  className="px-4 py-2 text-sm border-accent/50 bg-gradient-to-r from-accent/20 via-accent/10 to-primary/20 backdrop-blur-sm"
                >
                  <div className="flex items-center gap-1">
                    {[1,2,3,4,5].map((i) => (
                      <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="ml-2 font-medium bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">Trusted by Ohio DODD Agencies</span>
                </Badge>
              </motion.div>
              
              {/* Main Headline with gradient */}
              <motion.h1 
                variants={itemVariants}
                className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-6 leading-tight bg-gradient-to-r from-foreground via-accent to-foreground bg-clip-text text-transparent"
              >
                {heroCopy.headline}
              </motion.h1>
              
              {/* Subheadline */}
              <motion.p 
                variants={itemVariants}
                className="text-xl md:text-2xl text-muted-foreground mb-10 max-w-2xl mx-auto"
              >
                {heroCopy.subheadline}
              </motion.p>

              {/* Primary CTA with enhanced gradient */}
              <motion.div variants={itemVariants} className="mb-8">
                <Link to="/snapshot" onClick={handleSnapshotClick}>
                  <Button 
                    size="lg" 
                    className="gap-3 text-lg px-8 py-6 bg-gradient-to-r from-accent via-accent to-orange-500 hover:from-accent/90 hover:to-orange-500/90 text-accent-foreground font-semibold shadow-xl shadow-accent/40 transition-all hover:shadow-2xl hover:shadow-accent/50 hover:scale-105"
                  >
                    <Shield className="w-5 h-5" />
                    Start Free Snapshot
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                </Link>
              </motion.div>

              {/* Benefits Row with colored icons */}
              <motion.div 
                variants={itemVariants}
                className="flex flex-wrap justify-center gap-6 mb-12"
              >
                {benefits.map((benefit, index) => {
                  const colors = ["text-emerald-400", "text-blue-400", "text-violet-400"];
                  return (
                    <div key={index} className="flex items-center gap-2 text-muted-foreground">
                      <div className={`p-1.5 rounded-full bg-gradient-to-br ${index === 0 ? 'from-emerald-500/20 to-teal-500/20' : index === 1 ? 'from-blue-500/20 to-indigo-500/20' : 'from-violet-500/20 to-purple-500/20'}`}>
                        <benefit.icon className={`w-4 h-4 ${colors[index]}`} />
                      </div>
                      <span className="font-medium">{benefit.text}</span>
                    </div>
                  );
                })}
              </motion.div>

              {/* Stats with colored gradients */}
              <motion.div 
                variants={itemVariants}
                className="grid grid-cols-3 gap-4 max-w-md mx-auto"
              >
                {stats.map((stat, idx) => {
                  const gradients = [
                    "from-emerald-500/10 to-teal-500/10 border-emerald-500/30",
                    "from-blue-500/10 to-indigo-500/10 border-blue-500/30",
                    "from-violet-500/10 to-purple-500/10 border-violet-500/30"
                  ];
                  const textColors = ["text-emerald-400", "text-blue-400", "text-violet-400"];
                  return (
                    <div 
                      key={idx}
                      className={`text-center p-4 rounded-xl bg-gradient-to-br ${gradients[idx]} border backdrop-blur-sm`}
                    >
                      <span className={`text-2xl font-bold ${textColors[idx]}`}>{stat.value}</span>
                      <span className="block text-sm text-muted-foreground">{stat.label}</span>
                    </div>
                  );
                })}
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

        {/* Webinar Promo Section */}
        <section className="py-12 bg-gradient-to-b from-background via-purple-500/5 to-background">
          <div className="container px-4">
            <motion.div 
              className="max-w-xl mx-auto"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <WebinarPromoCard source="ad-lander" variant="full" />
            </motion.div>
          </div>
        </section>

        {/* Pain Points Section with gradient background */}
        <section className="py-16 bg-gradient-to-b from-muted/30 via-rose-500/5 to-muted/30 relative">
          <div className="absolute inset-0 bg-grid-pattern opacity-5" />
          <div className="container px-4 relative">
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
                {painPoints.map((point, index) => {
                  const gradients = [
                    "from-rose-500/10 to-red-500/10 border-rose-500/30",
                    "from-amber-500/10 to-orange-500/10 border-amber-500/30",
                    "from-pink-500/10 to-rose-500/10 border-pink-500/30"
                  ];
                  const iconColors = ["text-rose-400", "text-amber-400", "text-pink-400"];
                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card className={`border bg-gradient-to-br ${gradients[index]} hover:scale-105 transition-transform`}>
                        <CardContent className="p-6 text-center">
                          <point.icon className={`w-8 h-8 ${iconColors[index]} mx-auto mb-3`} />
                          <p className="font-medium text-foreground">{point.text}</p>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
              
              <motion.div 
                className="text-center mt-10"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
              >
                <p className="text-lg text-muted-foreground mb-6">
                  Our free Snapshot shows you exactly where you stand in <strong className="text-emerald-400">5 minutes</strong>.
                </p>
                <Link to="/snapshot" onClick={handleSnapshotClick}>
                  <Button size="lg" className="gap-2 bg-gradient-to-r from-primary to-indigo-600 hover:from-primary/90 hover:to-indigo-600/90 shadow-lg shadow-primary/30">
                    Get Your Free Score
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Social Proof with enhanced styling */}
        <section className="py-16 bg-gradient-to-b from-background via-accent/5 to-background">
          <div className="container px-4">
            <motion.div 
              className="max-w-2xl mx-auto"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <Card className="border-accent/30 bg-gradient-to-br from-accent/10 via-background to-amber-500/10 overflow-hidden relative">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent via-amber-400 to-orange-400" />
                <CardContent className="p-8 text-center">
                  <div className="flex justify-center gap-1 mb-4">
                    {[1,2,3,4,5].map((i) => (
                      <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400 drop-shadow-lg" />
                    ))}
                  </div>
                  <blockquote className="text-xl italic text-foreground mb-4">
                    "This platform saved us <span className="text-emerald-400 font-semibold not-italic">10+ hours weekly</span> on compliance tracking. 
                    Our last survey was <span className="text-accent font-semibold not-italic">citation-free!</span>"
                  </blockquote>
                  <p className="text-muted-foreground font-medium">
                    — Sarah M., Agency Director
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </section>

        {/* Agency Tier CTA Section */}
        <section className="py-16 bg-gradient-to-b from-background via-purple-500/10 to-background">
          <div className="container px-4">
            <motion.div 
              className="max-w-2xl mx-auto text-center"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <Badge className="mb-4 bg-gradient-to-r from-purple-500 to-violet-600 text-white border-0">
                Most Popular
              </Badge>
              <h2 className="text-2xl md:text-3xl font-display font-bold mb-4">
                Ready for Full Compliance Control?
              </h2>
              <p className="text-muted-foreground mb-6 max-w-lg mx-auto">
                Get the complete compliance operating system with document vault, decision logging, POC helper, and unlimited snapshots.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/pricing">
                  <Button 
                    size="lg" 
                    className="gap-2 bg-gradient-to-r from-purple-500 to-violet-600 hover:from-purple-600 hover:to-violet-700 text-white shadow-lg shadow-purple-500/30"
                  >
                    <Star className="w-5 h-5" />
                    Get Agency Plan — $1,467/quarter
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/pricing">
                  <Button variant="outline" size="lg" className="gap-2 border-purple-500/50 hover:bg-purple-500/10">
                    Compare All Plans
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Final CTA with gradient */}
        <section className="py-16 bg-gradient-to-br from-primary via-primary to-indigo-700 text-primary-foreground relative overflow-hidden">
          {/* Decorative elements */}
          <div className="absolute top-0 left-0 w-64 h-64 bg-gradient-to-br from-accent/30 to-transparent rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-0 w-64 h-64 bg-gradient-to-tl from-emerald-500/20 to-transparent rounded-full blur-3xl" />
          
          <div className="container px-4 relative">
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
                Join <span className="text-accent font-semibold">500+ Ohio agencies</span> who've taken control of their compliance
              </p>
              <Link to="/snapshot" onClick={handleSnapshotClick}>
                <Button 
                  size="lg" 
                  className="gap-3 text-lg px-8 py-6 font-semibold bg-gradient-to-r from-accent to-amber-500 hover:from-accent/90 hover:to-amber-500/90 text-accent-foreground shadow-2xl shadow-accent/40 hover:scale-105 transition-all"
                >
                  <Shield className="w-5 h-5" />
                  Start Free Snapshot Now
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <p className="text-sm text-primary-foreground/60 mt-4 flex items-center justify-center gap-3">
                <span className="flex items-center gap-1"><CheckCircle className="w-4 h-4 text-emerald-400" /> Free</span>
                <span>•</span>
                <span className="flex items-center gap-1"><CheckCircle className="w-4 h-4 text-emerald-400" /> No signup required</span>
                <span>•</span>
                <span className="flex items-center gap-1"><CheckCircle className="w-4 h-4 text-emerald-400" /> Results in 5 minutes</span>
              </p>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Footer with gradient accent */}
      <footer className="py-8 border-t border-border/50 bg-gradient-to-r from-background via-primary/5 to-background">
        <div className="container px-4 text-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Focused Driven Compliance Advisors, LLC. All rights reserved.
          </p>
          <div className="flex flex-wrap justify-center gap-4 mt-2">
            <Link to="/pricing" className="text-sm text-muted-foreground hover:text-accent transition-colors">
              Pricing
            </Link>
            <Link to="/privacy" className="text-sm text-muted-foreground hover:text-accent transition-colors">
              Privacy
            </Link>
            <Link to="/terms" className="text-sm text-muted-foreground hover:text-accent transition-colors">
              Terms
            </Link>
            <Link to="/email-preferences" className="text-sm text-muted-foreground hover:text-accent transition-colors">
              Email Preferences
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}