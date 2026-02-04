import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { 
  Receipt, 
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Camera,
  FileText,
  PieChart,
  DollarSign,
  Clock,
  Shield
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

export function ReceiptScanningHero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-accent/10 via-background to-background py-12 md:py-20 lg:py-28">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          className="absolute -top-40 -right-40 w-96 h-96 bg-accent/10 rounded-full blur-3xl"
          animate={{ scale: [1, 1.2, 1], opacity: [0.15, 0.25, 0.15] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className="absolute -bottom-40 -left-40 w-96 h-96 bg-primary/10 rounded-full blur-3xl"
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
          {/* Badge */}
          <motion.div variants={itemVariants}>
            <Badge 
              variant="secondary" 
              className="inline-flex items-center gap-2 bg-gradient-to-r from-primary/20 to-accent/20 border border-primary/30 px-4 py-2 text-sm mb-6"
            >
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="font-medium">AI-Powered Financial Intelligence</span>
            </Badge>
          </motion.div>
          
          {/* Main Headline */}
          <motion.h1 
            variants={itemVariants}
            className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-bold text-foreground mb-6 leading-tight"
          >
            Stop losing money to{" "}
            <span className="text-gradient-gold">lost receipts</span>
          </motion.h1>
          
          {/* Subheadline */}
          <motion.p 
            variants={itemVariants}
            className="text-lg sm:text-xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed"
          >
            Snap a photo. AI extracts the data. Auto-categorized for your agency type. 
            Generate tax-ready reports in seconds, not hours.
          </motion.p>

          {/* Pain Points Box */}
          <motion.div 
            variants={itemVariants}
            className="bg-card border border-border rounded-xl p-6 md:p-8 mb-10 max-w-3xl mx-auto text-left"
          >
            <h2 className="text-xl md:text-2xl font-semibold text-foreground mb-4">
              Sound familiar?
            </h2>
            <ul className="space-y-3 text-muted-foreground mb-6">
              <li className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-traffic-red mt-0.5 shrink-0" />
                <span>Hours spent manually entering receipt data</span>
              </li>
              <li className="flex items-start gap-3">
                <DollarSign className="h-5 w-5 text-traffic-red mt-0.5 shrink-0" />
                <span>Missed tax deductions because receipts got lost</span>
              </li>
              <li className="flex items-start gap-3">
                <FileText className="h-5 w-5 text-traffic-red mt-0.5 shrink-0" />
                <span>Generic software that doesn't understand HCBS expenses</span>
              </li>
            </ul>
            
            <div className="border-t pt-6">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-traffic-green" />
                FocusOS solves this with:
              </h3>
              <ul className="space-y-2 text-foreground">
                <li className="flex items-start gap-3">
                  <Camera className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                  <span><strong>Camera capture</strong> — Snap and done</span>
                </li>
                <li className="flex items-start gap-3">
                  <Sparkles className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                  <span><strong>AI extraction</strong> — Vendor, amount, date auto-parsed</span>
                </li>
                <li className="flex items-start gap-3">
                  <PieChart className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                  <span><strong>Provider-aware categories</strong> — Group Home, NEMT, Home Health specific</span>
                </li>
                <li className="flex items-start gap-3">
                  <Shield className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                  <span><strong>Audit-ready reports</strong> — P&L, Cash Flow, Tax summaries</span>
                </li>
              </ul>
            </div>
          </motion.div>

          {/* CTAs */}
          <motion.div 
            variants={itemVariants}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10"
          >
            <Link to="/expenses">
              <Button size="lg" className="h-14 px-8 text-lg gap-2 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg">
                <Receipt className="h-5 w-5" />
                Try Receipt Scanner
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Link to="/snapshot">
              <Button size="lg" variant="outline" className="h-14 px-8 text-lg gap-2">
                <Sparkles className="h-5 w-5" />
                See Full Platform
              </Button>
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div 
            variants={itemVariants}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto"
          >
            {[
              { icon: Clock, value: "< 10s", label: "Per Receipt" },
              { icon: Sparkles, value: "95%+", label: "Accuracy" },
              { icon: PieChart, value: "23+", label: "Category Types" },
              { icon: Shield, value: "Tax-Ready", label: "Reports" }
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
