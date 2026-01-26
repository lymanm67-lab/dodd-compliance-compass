import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowRight, 
  ClipboardCheck, 
  Clock, 
  Shield, 
  Sparkles,
  CheckCircle
} from "lucide-react";
import { motion } from "framer-motion";

interface SnapshotLeadCaptureCTAProps {
  variant?: "prominent" | "minimal";
  className?: string;
}

export function SnapshotLeadCaptureCTA({ 
  variant = "prominent", 
  className = "" 
}: SnapshotLeadCaptureCTAProps) {
  const benefits = [
    { icon: Clock, text: "Takes only 5 minutes" },
    { icon: Shield, text: "No account required" },
    { icon: CheckCircle, text: "Instant results" },
  ];

  if (variant === "minimal") {
    return (
      <motion.div 
        className={`text-center ${className}`}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <p className="text-sm text-primary-foreground/70 mb-3">
          Not ready to sign up? Try our free tool first:
        </p>
        <Link to="/snapshot">
          <Button 
            variant="heroOutline" 
            size="lg" 
            className="gap-2 border-accent/50 hover:border-accent text-primary-foreground"
          >
            <ClipboardCheck className="w-4 h-4" />
            Free Compliance Snapshot
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div 
      className={className}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4, duration: 0.5 }}
    >
      <Card className="relative overflow-hidden border-accent/30 bg-gradient-to-br from-accent/10 via-background to-primary/5 backdrop-blur-sm">
        {/* Decorative gradient line */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-accent via-primary to-accent" />
        
        <CardContent className="p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-center gap-6">
            {/* Icon and Content */}
            <div className="flex-1">
              <div className="flex items-start gap-4">
                <motion.div 
                  className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent to-accent/70 flex items-center justify-center shadow-lg shrink-0"
                  whileHover={{ scale: 1.05, rotate: 5 }}
                  transition={{ type: "spring", stiffness: 400 }}
                >
                  <ClipboardCheck className="w-7 h-7 text-accent-foreground" />
                </motion.div>
                
                <div>
                  <Badge variant="outline" className="mb-2 text-xs border-accent/50 text-accent">
                    <Sparkles className="w-3 h-3 mr-1" />
                    Free Assessment
                  </Badge>
                  <h3 className="text-xl font-display font-semibold text-foreground mb-2">
                    Not ready to sign up yet?
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Take our free <span className="font-medium text-foreground">Compliance Snapshot</span> to 
                    see where your agency stands across 5 key compliance domains. No account needed.
                  </p>
                </div>
              </div>
              
              {/* Benefits */}
              <div className="flex flex-wrap gap-4 mt-4 ml-0 md:ml-[72px]">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <benefit.icon className="w-4 h-4 text-accent" />
                    <span>{benefit.text}</span>
                  </div>
                ))}
              </div>
            </div>
            
            {/* CTA Button */}
            <div className="shrink-0">
              <Link to="/snapshot">
                <Button 
                  size="lg" 
                  className="w-full md:w-auto gap-2 bg-accent hover:bg-accent/90 text-accent-foreground font-semibold shadow-lg"
                >
                  Start Free Snapshot
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
