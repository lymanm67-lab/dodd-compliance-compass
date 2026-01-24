import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Camera, 
  BookOpen, 
  FileText, 
  Rocket,
  ArrowRight,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { motion } from "framer-motion";

const roadmapSteps = [
  {
    step: 1,
    title: "Take Your Snapshot",
    description: "Complete our free 5-minute compliance assessment to see exactly where you stand.",
    icon: Camera,
    link: "/snapshot",
    cta: "Start Snapshot",
    highlight: "Free • 5 minutes",
    color: "from-amber-500 to-orange-500",
  },
  {
    step: 2,
    title: "Explore Free Tools",
    description: "Discover MUI guides, waiver comparisons, and other free resources to strengthen your compliance.",
    icon: BookOpen,
    link: "/#free-tools",
    cta: "View Free Tools",
    highlight: "6 free tools",
    color: "from-emerald-500 to-teal-500",
  },
  {
    step: 3,
    title: "Learn the Framework",
    description: "Understand the SCALE Effect Blueprint and how it connects all areas of compliance.",
    icon: FileText,
    link: "/how-it-works",
    cta: "Learn SCALE",
    highlight: "5 domains",
    color: "from-blue-500 to-indigo-500",
  },
  {
    step: 4,
    title: "Get Audit-Ready",
    description: "Upgrade to unlock advanced tools, tracking, and team features for complete compliance management.",
    icon: Rocket,
    link: "/pricing",
    cta: "See Plans",
    highlight: "Pro features",
    color: "from-purple-500 to-pink-500",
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
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Follow this simple 4-step path to go from compliance uncertainty to audit-ready confidence
          </p>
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
            {roadmapSteps.map((step, index) => (
              <motion.div 
                key={step.step}
                variants={itemVariants}
                className="relative"
              >
                {/* Connector line for desktop */}
                {index < roadmapSteps.length - 1 && (
                  <div className="hidden lg:block absolute top-12 left-full w-6 h-0.5 bg-gradient-to-r from-border to-transparent z-10" />
                )}
                
                <Card className="h-full group hover:shadow-lg transition-all duration-300 border-border/50 overflow-hidden">
                  {/* Step number badge */}
                  <div className={`absolute -top-1 -left-1 w-10 h-10 rounded-br-2xl bg-gradient-to-br ${step.color} flex items-center justify-center shadow-md`}>
                    <span className="text-white font-bold text-sm">{step.step}</span>
                  </div>
                  
                  <CardContent className="pt-10 pb-6 px-5">
                    {/* Icon */}
                    <motion.div 
                      className={`w-12 h-12 rounded-xl bg-gradient-to-br ${step.color} bg-opacity-10 flex items-center justify-center mb-4 shadow-sm`}
                      whileHover={{ scale: 1.05 }}
                      transition={{ type: "spring", stiffness: 400 }}
                    >
                      <step.icon className="w-6 h-6 text-white" />
                    </motion.div>
                    
                    {/* Highlight badge */}
                    <Badge variant="secondary" className="mb-3 text-xs">
                      {step.highlight}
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
                        variant="outline" 
                        size="sm" 
                        className="w-full group/btn hover:bg-primary hover:text-primary-foreground transition-colors"
                      >
                        {step.cta}
                        <ArrowRight className="w-3 h-3 ml-2 transition-transform group-hover/btn:translate-x-1" />
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Bottom CTA */}
        <motion.div 
          className="text-center mt-12"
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
            <Link to="/snapshot">
              <Button size="lg" className="gap-2 shadow-lg">
                Begin Step 1
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}