import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserPlus, Lightbulb, ArrowRight, Sparkles, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

const featuredTools = [
  {
    title: "Staff Onboarding",
    description: "Streamline new employee compliance training with our step-by-step onboarding system.",
    icon: UserPlus,
    link: "/onboarding",
    badge: "Essential",
    badgeVariant: "default" as const,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
    features: [
      "Interactive checklists",
      "Progress tracking",
      "Documentation templates",
    ],
  },
  {
    title: "AI Idea Evaluator",
    description: "Get instant AI-powered feedback on your compliance improvement ideas.",
    icon: Lightbulb,
    link: "/evaluate",
    badge: "Pro Feature",
    badgeVariant: "secondary" as const,
    color: "text-accent",
    bgColor: "bg-accent/10",
    features: [
      "AI-powered analysis",
      "Risk assessment",
      "Implementation guidance",
    ],
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: {
      type: "spring" as const,
      stiffness: 100,
      damping: 15,
    },
  },
};

export function FeaturedToolsSection() {
  return (
    <div className="mb-10">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Sparkles className="h-5 w-5 text-accent" />
          <h2 className="font-display text-xl font-bold text-foreground">Featured Tools</h2>
        </div>
        <Link to="/pricing" className="text-sm text-primary hover:underline flex items-center gap-1">
          View all features
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      
      <motion.div 
        className="grid md:grid-cols-2 gap-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {featuredTools.map((tool) => (
          <motion.div key={tool.title} variants={cardVariants}>
            <Card className="h-full transition-all hover:shadow-lg hover:border-primary/50 group">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className={`w-12 h-12 rounded-xl ${tool.bgColor} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                    <tool.icon className={`h-6 w-6 ${tool.color}`} />
                  </div>
                  <Badge variant={tool.badgeVariant} className="text-xs">
                    {tool.badge}
                  </Badge>
                </div>
                <CardTitle className="text-lg">{tool.title}</CardTitle>
                <CardDescription>{tool.description}</CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <ul className="space-y-2 mb-4">
                  {tool.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle className="h-4 w-4 text-primary flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button asChild className="w-full group-hover:bg-primary/90">
                  <Link to={tool.link}>
                    Get Started
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
