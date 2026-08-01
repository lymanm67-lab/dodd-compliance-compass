import { motion } from "framer-motion";
import { EditableText } from "@/components/editor/EditableText";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { 
  Shield, 
  CalendarCheck,
  ArrowRight,
  CheckCircle2,
  FileCheck,
  Users,
  ClipboardCheck
} from "lucide-react";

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

export function AuditReadyHero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-background to-background py-12 md:py-20 lg:py-28">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          className="absolute -top-40 -right-40 w-96 h-96 bg-primary/10 rounded-full blur-3xl"
          animate={{ scale: [1, 1.2, 1], opacity: [0.15, 0.25, 0.15] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className="absolute -bottom-40 -left-40 w-96 h-96 bg-accent/10 rounded-full blur-3xl"
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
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
              className="inline-flex items-center gap-2 bg-traffic-green/10 border border-traffic-green/30 text-traffic-green px-4 py-2 text-sm mb-6"
            >
              <Shield className="w-4 h-4" />
              <EditableText contentKey="home.hero.badge" className="font-medium">Purpose-Built for Ohio HCBS Providers</EditableText>
            </Badge>
          </motion.div>
          
          {/* Main Headline */}
          <motion.h1 
            variants={itemVariants}
            className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-bold text-foreground mb-6 leading-tight"
          >
            <EditableText contentKey="home.hero.headlineLine1">Be audit-ready</EditableText>{" "}
            <EditableText contentKey="home.hero.headlineHighlight" className="text-gradient-gold">all year</EditableText>,
            <br className="hidden sm:block" />
            <EditableText contentKey="home.hero.headlineLine2">not just audit week.</EditableText>
          </motion.h1>
          
          {/* Subheadline */}
          <motion.p 
            variants={itemVariants}
            className="text-lg sm:text-xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed"
          >
            <EditableText contentKey="home.hero.subheadline" multiline>From daily monitoring to audit readiness, FocusOS keeps your agency compliant and sustainable.</EditableText>
          </motion.p>

          {/* Emotional Appeal Box */}
          <motion.div 
            variants={itemVariants}
            className="bg-card border border-border rounded-xl p-6 md:p-8 mb-10 max-w-3xl mx-auto text-left"
          >
            <h2 className="text-xl md:text-2xl font-semibold text-foreground mb-4 flex items-center gap-2">
              <CalendarCheck className="h-6 w-6 text-traffic-green" />
              <EditableText contentKey="home.hero.imagineHeading" multiline>Imagine what it would feel like to pass your next audit with minor to no citations.</EditableText>
            </h2>
            <ul className="space-y-3 text-muted-foreground">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-traffic-green mt-0.5 shrink-0" />
                <EditableText contentKey="home.hero.bullet1">No last-minute scramble.</EditableText>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-traffic-green mt-0.5 shrink-0" />
                <EditableText contentKey="home.hero.bullet2">No hunting through inboxes.</EditableText>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-traffic-green mt-0.5 shrink-0" />
                <EditableText contentKey="home.hero.bullet3">No sinking feeling that something got missed.</EditableText>
              </li>
            </ul>
            <p className="mt-6 text-foreground font-medium">
              FocusOS turns daily compliance work into organized proof, so audit week becomes <span className="text-traffic-green">confirmation, not chaos</span>. It supports quality care and a clear path for staff growth, because strong documentation should reflect strong service—not stress.
            </p>
          </motion.div>

          {/* CTAs */}
          <motion.div 
            variants={itemVariants}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10"
          >
            <Link to="/snapshot">
              <Button size="lg" className="h-14 px-8 text-lg gap-2 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg">
                <ClipboardCheck className="h-5 w-5" />
                <EditableText contentKey="home.hero.primaryCtaLabel">Take the FocusOS Snapshot</EditableText>
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Link to="/consultation">
              <Button size="lg" variant="outline" className="h-14 px-8 text-lg gap-2 border-accent text-accent hover:bg-accent/10">
                <CalendarCheck className="h-5 w-5" />
                <EditableText contentKey="home.hero.secondaryCtaLabel">Book a Demo</EditableText>
              </Button>
            </Link>
          </motion.div>

          {/* Beta Tester Video */}
          <motion.div 
            variants={itemVariants}
            className="max-w-3xl mx-auto mb-10"
          >
            <div className="rounded-xl overflow-hidden border border-border shadow-lg aspect-video">
              <iframe
                src="https://www.youtube.com/embed/862BPb0Chak"
                title="FocusOS Beta Testers"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
              />
            </div>
          </motion.div>

          {/* Quick Stats - Defensible Claims */}
          <motion.div 
            variants={itemVariants}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto"
          >
            {[
              { icon: Shield, value: "500+", label: "Ohio Providers" },
              { icon: FileCheck, value: "Minutes", label: "To Audit Packet" },
              { icon: Users, value: "Role-Based", label: "Training Matrix" },
              { icon: ClipboardCheck, value: "Daily", label: "Compliance Monitoring" }
            ].map((stat, idx) => (
              <div key={idx} className="bg-card/50 border border-border/50 rounded-lg p-4 text-center">
                <stat.icon className="h-6 w-6 mx-auto mb-2 text-primary" />
                <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
