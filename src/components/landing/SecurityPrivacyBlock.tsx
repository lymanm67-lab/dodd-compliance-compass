import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { 
  Shield, 
  Lock, 
  Server, 
  Eye, 
  FileCheck,
  ExternalLink,
  CheckCircle2
} from "lucide-react";

const securityFeatures = [
  {
    icon: Lock,
    title: "256-bit Encryption",
    description: "All data encrypted in transit and at rest"
  },
  {
    icon: Server,
    title: "SOC 2 Infrastructure",
    description: "Hosted on enterprise-grade cloud infrastructure"
  },
  {
    icon: Eye,
    title: "No Data Selling",
    description: "Your data is never sold or shared with third parties"
  },
  {
    icon: FileCheck,
    title: "HIPAA-Mindful Design",
    description: "Built with healthcare data handling best practices"
  }
];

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

export function SecurityPrivacyBlock() {
  return (
    <section className="py-12 md:py-16 bg-muted/30">
      <div className="container px-4">
        <motion.div
          className="max-w-4xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          <Card className="border-primary/20 bg-card/50 backdrop-blur-sm overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-traffic-green via-primary to-traffic-green" />
            <CardContent className="p-6 md:p-8">
              <div className="flex flex-col md:flex-row gap-6 items-start">
                {/* Header */}
                <div className="flex-1">
                  <motion.div variants={itemVariants} className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-traffic-green/10 flex items-center justify-center">
                      <Shield className="w-6 h-6 text-traffic-green" />
                    </div>
                    <div>
                      <Badge variant="outline" className="mb-1 text-xs border-traffic-green/50 text-traffic-green">
                        <Lock className="w-3 h-3 mr-1" />
                        Enterprise Security
                      </Badge>
                      <h3 className="text-xl font-display font-semibold text-foreground">
                        Your Data Security Matters
                      </h3>
                    </div>
                  </motion.div>
                  
                  <motion.p variants={itemVariants} className="text-muted-foreground mb-6">
                    COMPASS is built with security-first architecture. Your compliance data stays protected with 
                    industry-leading encryption and privacy controls.
                  </motion.p>

                  {/* Security Features Grid */}
                  <motion.div 
                    variants={itemVariants}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                  >
                    {securityFeatures.map((feature, idx) => (
                      <div 
                        key={idx} 
                        className="flex items-start gap-3 p-3 rounded-lg bg-background/50 border border-border/50"
                      >
                        <div className="w-8 h-8 rounded-lg bg-traffic-green/10 flex items-center justify-center shrink-0">
                          <feature.icon className="w-4 h-4 text-traffic-green" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">{feature.title}</p>
                          <p className="text-xs text-muted-foreground">{feature.description}</p>
                        </div>
                      </div>
                    ))}
                  </motion.div>
                </div>

                {/* CTA Side */}
                <motion.div 
                  variants={itemVariants}
                  className="w-full md:w-auto flex flex-col gap-3"
                >
                  <div className="p-4 rounded-lg bg-background border border-border text-center">
                    <CheckCircle2 className="w-8 h-8 text-traffic-green mx-auto mb-2" />
                    <p className="text-sm font-medium text-foreground mb-1">
                      No Credit Card Required
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Start free, upgrade when ready
                    </p>
                  </div>
                  
                  <Link to="/privacy">
                    <Button variant="outline" className="w-full gap-2 text-sm">
                      Read Privacy Policy
                      <ExternalLink className="w-3 h-3" />
                    </Button>
                  </Link>
                  
                  <Link to="/terms">
                    <Button variant="ghost" className="w-full gap-2 text-sm text-muted-foreground">
                      Terms of Service
                      <ExternalLink className="w-3 h-3" />
                    </Button>
                  </Link>
                </motion.div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}
