import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Gift, 
  Camera, 
  AlertTriangle, 
  FileText, 
  Flower2, 
  DollarSign, 
  Bell,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Map,
  BarChart3,
  TrendingUp
} from "lucide-react";
import { motion } from "framer-motion";
import { StartFreeFeaturesTourButton } from "@/components/FreeFeaturesTour";

const freeTools = [
  {
    icon: Camera,
    title: "Compliance Snapshot",
    description: "Free self-assessment with traffic light dashboard",
    href: "/snapshot",
    highlight: "2 per year"
  },
  {
    icon: AlertTriangle,
    title: "MUI Reporting Guide",
    description: "Complete OAC 5123-17 incident reporting reference",
    href: "/mui-reporting",
    highlight: "Full access"
  },
  {
    icon: FileText,
    title: "Waiver Comparison",
    description: "Compare IO, Level One, SELF waivers side-by-side",
    href: "/waiver-comparison",
    highlight: "Full access"
  },
  {
    icon: Flower2,
    title: "LifeCourse Framework",
    description: "Person-centered planning tools and resources",
    href: "/lifecourse",
    highlight: "Full access"
  },
  {
    icon: DollarSign,
    title: "Billable Services Guide",
    description: "Revenue opportunities and billing rates",
    href: "/billable-services",
    highlight: "Full access"
  },
  {
    icon: Bell,
    title: "DODD Changes Feed",
    description: "Stay updated on regulatory changes",
    href: "/dodd-changes",
    highlight: "Basic access"
  },
  {
    icon: BarChart3,
    title: "Industry Analytics",
    description: "DSP wage benchmarks, peer comparisons & market insights",
    href: "/industry-analytics",
    highlight: "Demo Mode",
    featured: true
  }
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.4 }
  }
};

export function FreeToolsSection() {
  return (
    <section className="py-16 md:py-24 bg-muted/30">
      <div className="container px-4">
        <motion.div 
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <Badge className="mb-4 px-4 py-2 bg-traffic-green/10 text-traffic-green border-traffic-green/30">
            <Gift className="w-4 h-4 mr-2" />
            100% Free - No Credit Card Required
          </Badge>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
            What's Included Free
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Essential compliance tools for every Ohio DODD provider agency—no subscription needed.
          </p>
        </motion.div>

        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-6xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {freeTools.map((tool) => (
            <motion.div key={tool.title} variants={itemVariants}>
              <Link to={tool.href}>
                <Card className={`h-full transition-all hover:shadow-lg group cursor-pointer bg-card ${
                  (tool as any).featured 
                    ? "border-2 border-accent/50 hover:border-accent ring-2 ring-accent/20" 
                    : "hover:border-traffic-green/50"
                }`}>
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-xl transition-colors ${
                        (tool as any).featured 
                          ? "bg-accent/10 text-accent group-hover:bg-accent group-hover:text-white"
                          : "bg-traffic-green/10 text-traffic-green group-hover:bg-traffic-green group-hover:text-white"
                      }`}>
                        <tool.icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <h3 className={`font-semibold transition-colors ${
                            (tool as any).featured 
                              ? "text-foreground group-hover:text-accent"
                              : "text-foreground group-hover:text-traffic-green"
                          }`}>
                            {tool.title}
                          </h3>
                          {(tool as any).featured && (
                            <Badge className="text-xs bg-accent/10 text-accent border-accent/30 shrink-0">
                              <TrendingUp className="h-3 w-3 mr-1" />
                              New
                            </Badge>
                          )}
                          <Badge variant="outline" className={`text-xs shrink-0 ${
                            (tool as any).featured 
                              ? "text-accent border-accent/30"
                              : "text-traffic-green border-traffic-green/30"
                          }`}>
                            {tool.highlight}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {tool.description}
                        </p>
                      </div>
                      <ArrowRight className={`h-4 w-4 group-hover:translate-x-1 transition-all shrink-0 mt-1 ${
                        (tool as any).featured 
                          ? "text-muted-foreground group-hover:text-accent"
                          : "text-muted-foreground group-hover:text-traffic-green"
                      }`} />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </motion.div>

        {/* Benefits list */}
        <motion.div 
          className="mt-10 flex flex-wrap justify-center gap-4 text-sm"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          {[
            "No credit card required",
            "Instant access",
            "Export your results",
            "DODD-aligned content"
          ].map((benefit) => (
            <div key={benefit} className="flex items-center gap-2 text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-traffic-green" />
              <span>{benefit}</span>
            </div>
          ))}
        </motion.div>

        {/* CTA */}
        <motion.div 
          className="text-center mt-10"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/snapshot">
              <Button size="lg" className="gap-2">
                <Camera className="w-4 h-4" />
                Start Free Snapshot
              </Button>
            </Link>
            <StartFreeFeaturesTourButton className="gap-2" variant="outline" />
            <Link to="/pricing">
              <Button variant="outline" size="lg" className="gap-2">
                <Sparkles className="w-4 h-4" />
                See Pro Features
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
