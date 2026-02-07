import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, X, ArrowRight, Eye } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const cardVariants = {
  hidden: { opacity: 0, y: 50, scale: 0.9 },
  visible: {
    opacity: 1, y: 0, scale: 1,
    transition: { type: "spring" as const, stiffness: 100, damping: 15 },
  },
};

const FREE_FEATURES = [
  "FocusOS Snapshot (2/year)",
  "Basic Dashboard",
  "MUI Reporting Guide",
  "Waiver Comparison Tool",
  "LifeCourse Framework",
  "Billable Services Guide",
];

const FREE_LIMITATIONS = [
  "No printing or exports",
  "No file uploads",
  "No compliance calendar",
  "No team features",
];

export function FreeTierCard() {
  return (
    <motion.div variants={cardVariants}>
      <Card className="relative overflow-hidden h-full border-dashed border-border/60 bg-muted/20">
        <Badge variant="secondary" className="absolute top-4 right-4 text-[10px]">
          <Eye className="h-3 w-3 mr-1" />
          Preview
        </Badge>

        <CardHeader className="pt-12">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-muted">
              <Eye className="h-4 w-4 text-muted-foreground" />
            </div>
            <CardTitle className="text-lg text-muted-foreground">Free</CardTitle>
          </div>

          <div className="mt-2">
            <span className="text-3xl font-display font-bold text-muted-foreground">$0</span>
            <span className="text-muted-foreground text-sm">/forever</span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Explore core compliance resources
          </p>
        </CardHeader>

        <CardContent className="space-y-4">
          <ul className="space-y-2 text-sm">
            {FREE_FEATURES.map((feature, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <Check className="h-4 w-4 text-muted-foreground/60 shrink-0 mt-0.5" />
                <span className="text-muted-foreground">{feature}</span>
              </li>
            ))}
          </ul>

          <div className="border-t border-border/30 pt-3">
            <p className="text-[10px] text-muted-foreground/60 font-medium uppercase tracking-wide mb-2">
              Not included
            </p>
            <ul className="space-y-1 text-sm">
              {FREE_LIMITATIONS.map((limitation, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <X className="h-3 w-3 text-muted-foreground/40 shrink-0 mt-1" />
                  <span className="text-muted-foreground/50 text-xs">{limitation}</span>
                </li>
              ))}
            </ul>
          </div>

          <Button variant="ghost" className="w-full gap-2 text-muted-foreground" asChild>
            <Link to="/?redirect=/dashboard">
              Sign Up Free
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}
