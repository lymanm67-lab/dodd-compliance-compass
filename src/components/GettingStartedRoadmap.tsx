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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {roadmapSteps.map((step, index) => {
              const completed = isComplete(step.id);
              const isNext = nextStep?.id === step.id;
              
              return (
                <motion.div 
                  key={step.step}
                  variants={itemVariants}
                  className="relative"
                >
                  {/* Connector line for desktop */}
                  {index < roadmapSteps.length - 1 && (
                    <div className={`hidden lg:block absolute top-12 left-full w-6 h-0.5 z-10 ${
                      completed ? "bg-traffic-green" : "bg-gradient-to-r from-border to-transparent"
                    }`} />
                  )}
                  
                  <Card className={`h-full group hover:shadow-lg transition-all duration-300 overflow-hidden ${
                    completed 
                      ? "border-traffic-green/50 bg-traffic-green/5" 
                      : isNext 
                        ? "border-primary/50 ring-2 ring-primary/20" 
                        : "border-border/50"
                  }`}>
                    {/* Step number badge */}
                    <div className={`absolute -top-1 -left-1 w-10 h-10 rounded-br-2xl flex items-center justify-center shadow-md ${
                      completed 
                        ? "bg-traffic-green" 
                        : `bg-gradient-to-br ${step.color}`
                    }`}>
                      {completed ? (
                        <Check className="w-5 h-5 text-white" />
                      ) : (
                        <span className="text-white font-bold text-sm">{step.step}</span>
                      )}
                    </div>
                    
                    <CardContent className="pt-10 pb-6 px-5">
                      {/* Icon */}
                      <motion.div 
                        className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 shadow-sm ${
                          completed 
                            ? "bg-traffic-green" 
                            : `bg-gradient-to-br ${step.color}`
                        }`}
                        whileHover={{ scale: 1.05 }}
                        transition={{ type: "spring", stiffness: 400 }}
                      >
                        <step.icon className="w-6 h-6 text-white" />
                      </motion.div>
                      
                      {/* Highlight badge */}
                      <Badge variant={completed ? "default" : "secondary"} className={`mb-3 text-xs ${
                        completed ? "bg-traffic-green/20 text-traffic-green border-traffic-green/30" : ""
                      }`}>
                        {completed ? "Completed" : step.highlight}
                      </Badge>
                      
                      {/* Title */}
                      <h3 className="text-lg font-display font-semibold text-foreground mb-2">
                        {step.title}
                      </h3>
                      
                      {/* Description */}
                      <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                        {step.description}
                      </p>
                      
                      {/* CTA Button */}
                      <Link to={step.link}>
                        <Button 
                          variant={completed ? "outline" : isNext ? "default" : "outline"}
                          size="sm" 
                          className={`w-full group/btn transition-colors ${
                            completed 
                              ? "border-traffic-green/50 text-traffic-green hover:bg-traffic-green/10" 
                              : isNext 
                                ? "" 
                                : "hover:bg-primary hover:text-primary-foreground"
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