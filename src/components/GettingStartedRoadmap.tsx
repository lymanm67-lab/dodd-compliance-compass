import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Camera, 
  BookOpen, 
  FileText, 
  Rocket,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Check,
  ExternalLink,
} from "lucide-react";
import { motion } from "framer-motion";
import { useRoadmapProgress } from "@/hooks/useRoadmapProgress";

const roadmapSteps = [
  {
    step: 1,
    id: "snapshot",
    title: "Take Your Snapshot",
    description: "Complete our free 5-minute compliance assessment to see exactly where you stand.",
    icon: Camera,
    link: "/snapshot",
    cta: "Start Snapshot",
    completedCta: "Completed ✓",
    highlight: "Free • 5 minutes",
    color: "from-amber-500 to-orange-500",
    trackKey: "complianceResults", // localStorage key to check
  },
  {
    step: 2,
    id: "free-tools",
    title: "Explore Free Tools",
    description: "Discover MUI guides, waiver comparisons, and other free resources to strengthen your compliance.",
    icon: BookOpen,
    link: "/#free-tools",
    cta: "View Free Tools",
    completedCta: "Explored ✓",
    highlight: "6 free tools",
    color: "from-emerald-500 to-teal-500",
    trackKey: "free-features-tour-complete",
  },
  {
    step: 3,
    id: "framework",
    title: "Learn the Framework",
    description: "Understand the SCALE Effect Blueprint and how it connects all areas of compliance.",
    icon: FileText,
    link: "/how-it-works",
    cta: "Learn SCALE",
    completedCta: "Learned ✓",
    highlight: "5 domains",
    color: "from-blue-500 to-indigo-500",
    trackKey: "visited-how-it-works",
  },
  {
    step: 4,
    id: "pricing",
    title: "Get Audit-Ready",
    description: "Upgrade to unlock advanced tools, tracking, and team features for complete compliance management.",
    icon: Rocket,
    link: "/pricing",
    cta: "See Plans",
    completedCta: "Viewed ✓",
    highlight: "Pro features",
    color: "from-purple-500 to-pink-500",
    trackKey: "visited-pricing",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.5 }
  }
};

export function GettingStartedRoadmap() {
  const { isComplete, markComplete, completedCount, totalSteps, progressPercent } = useRoadmapProgress();
  const location = useLocation();

  // Auto-detect completion based on localStorage keys
  useEffect(() => {
    roadmapSteps.forEach((step) => {
      if (step.trackKey && localStorage.getItem(step.trackKey)) {
        if (!isComplete(step.id)) {
          markComplete(step.id);
        }
      }
    });
  }, [isComplete, markComplete]);

  // Track page visits for framework and pricing
  useEffect(() => {
    if (location.pathname === "/how-it-works") {
      localStorage.setItem("visited-how-it-works", "true");
      markComplete("framework");
    }
    if (location.pathname === "/pricing") {
      localStorage.setItem("visited-pricing", "true");
      markComplete("pricing");
    }
  }, [location.pathname, markComplete]);

  // Find next incomplete step
  const nextStep = roadmapSteps.find((step) => !isComplete(step.id));

  return (
    <section className="py-16 md:py-24 bg-muted/30">
      <div className="container px-4">
        {/* Section Header */}
        <motion.div 
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <Badge variant="outline" className="mb-4 px-4 py-1 border-primary/30">
            <Sparkles className="w-3 h-3 mr-2 text-primary" />
            Getting Started
          </Badge>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
            Your Compliance Journey
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6">
            Follow this simple 4-step path to go from compliance uncertainty to audit-ready confidence
          </p>
          
          {/* Progress Bar */}
          <div className="max-w-md mx-auto">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-muted-foreground">Your Progress</span>
              <span className="font-medium text-foreground">{completedCount}/{totalSteps} steps</span>
            </div>
            <Progress value={progressPercent} className="h-2" />
            {completedCount === totalSteps && (
              <p className="text-sm text-traffic-green mt-2 font-medium flex items-center justify-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                Journey Complete! You're audit-ready.
              </p>
            )}
          </div>
        </motion.div>

        {/* Roadmap Steps */}
        <motion.div 
          className="max-w-5xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {roadmapSteps.map((step, index) => {
              const completed = isComplete(step.id);
              const isNext = nextStep?.id === step.id;
              
              return (
                <motion.div 
                  key={step.step}
                  variants={itemVariants}
                  className="relative"
                >
                  {/* Connector line for desktop - now between step indicators */}
                  {index < roadmapSteps.length - 1 && (
                    <div className={`hidden lg:block absolute top-7 left-[calc(50%+28px)] w-[calc(100%-56px+1.5rem)] h-0.5 z-0 ${
                      completed ? "bg-traffic-green" : "bg-border/50"
                    }`} />
                  )}
                  
                  <Card className={`h-full group hover:shadow-lg transition-all duration-300 border-0 bg-card/50 backdrop-blur-sm ${
                    completed 
                      ? "ring-1 ring-traffic-green/40" 
                      : isNext 
                        ? "ring-2 ring-primary/30 shadow-md" 
                        : "ring-1 ring-border/30"
                  }`}>
                    <CardContent className="pt-5 pb-5 px-5">
                      {/* Step indicator row - number + line + icon */}
                      <div className="flex items-center gap-3 mb-4">
                        {/* Step number circle */}
                        <div className={`relative z-10 w-14 h-14 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                          completed 
                            ? "bg-traffic-green shadow-lg shadow-traffic-green/20" 
                            : isNext
                              ? "bg-primary shadow-lg shadow-primary/20"
                              : "bg-muted border-2 border-border"
                        }`}>
                          {completed ? (
                            <Check className="w-6 h-6 text-white" />
                          ) : (
                            <span className={`font-display font-bold text-xl ${
                              isNext ? "text-primary-foreground" : "text-muted-foreground"
                            }`}>{step.step}</span>
                          )}
                        </div>
                        
                        {/* Icon with subtle background */}
                        <motion.div 
                          className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
                            completed 
                              ? "bg-traffic-green/10" 
                              : isNext
                                ? "bg-primary/10"
                                : "bg-muted"
                          }`}
                          whileHover={{ scale: 1.05 }}
                          transition={{ type: "spring", stiffness: 400 }}
                        >
                          <step.icon className={`w-5 h-5 ${
                            completed 
                              ? "text-traffic-green" 
                              : isNext
                                ? "text-primary"
                                : "text-muted-foreground"
                          }`} />
                        </motion.div>
                      </div>
                      
                      {/* Highlight badge */}
                      <Badge variant="secondary" className={`mb-2 text-xs font-medium ${
                        completed 
                          ? "bg-traffic-green/15 text-traffic-green border-0" 
                          : isNext
                            ? "bg-primary/15 text-primary border-0"
                            : "bg-muted text-muted-foreground border-0"
                      }`}>
                        {completed ? "Completed" : step.highlight}
                      </Badge>
                      
                      {/* Title */}
                      <h3 className="text-base font-display font-semibold text-foreground mb-2 leading-tight">
                        {step.title}
                      </h3>
                      
                      {/* Description */}
                      <p className="text-sm text-muted-foreground mb-4 leading-relaxed line-clamp-2">
                        {step.description}
                      </p>
                      
                      {/* CTA Button */}
                      <Link to={step.link}>
                        <Button 
                          variant={completed ? "ghost" : isNext ? "default" : "outline"}
                          size="sm" 
                          className={`w-full group/btn transition-all ${
                            completed 
                              ? "text-traffic-green hover:bg-traffic-green/10" 
                              : isNext 
                                ? "shadow-sm" 
                                : "hover:bg-primary hover:text-primary-foreground border-border/50"
                          }`}
                        >
                          {completed ? step.completedCta : step.cta}
                          {!completed && (
                            <ArrowRight className="w-3 h-3 ml-2 transition-transform group-hover/btn:translate-x-1" />
                          )}
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* DODD Forms Resource Link */}
        <motion.div 
          className="text-center mt-10"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <a 
            href="https://dodd.ohio.gov/forms-and-rules" 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            <FileText className="w-4 h-4" />
            <span>Access official DODD forms & compliance tools</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </motion.div>

        {/* Bottom CTA */}
        <motion.div 
          className="text-center mt-8"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <div className="inline-flex items-center gap-2 text-sm text-muted-foreground mb-4">
            <CheckCircle2 className="w-4 h-4 text-traffic-green" />
            <span>No credit card required to get started</span>
          </div>
          <div>
            <Link to={nextStep?.link || "/snapshot"}>
              <Button size="lg" className="gap-2 shadow-lg">
                {nextStep ? `Continue: Step ${nextStep.step}` : "Start Over"}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}