import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  DollarSign,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Award,
  MapPin
} from "lucide-react";
import { motion } from "framer-motion";

const benefits = [
  {
    icon: DollarSign,
    title: "Wage Benchmarks",
    description: "See how your DSP pay compares to Ohio regional averages"
  },
  {
    icon: TrendingUp,
    title: "Turnover Insights",
    description: "Understand industry retention rates by region"
  },
  {
    icon: MapPin,
    title: "County-Level Data",
    description: "Drill down to your specific Ohio county"
  },
  {
    icon: Award,
    title: "Benefits Analysis",
    description: "Compare health insurance, PTO, and retirement offerings"
  }
];

export function DSPSurveyPromo() {
  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-background via-primary/5 to-background">
      <div className="container px-4">
        <motion.div 
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <Badge className="mb-4 px-4 py-2 bg-accent/10 text-accent border-accent/30">
            <BarChart3 className="w-4 h-4 mr-2" />
            Ohio Industry Intelligence
          </Badge>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
            DSP Compensation Survey
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Contribute anonymously and unlock Ohio's most comprehensive DSP wage and benefits benchmarks.
            <span className="block mt-2 text-accent font-medium">Free for all participants.</span>
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto items-center">
          {/* Left: Benefits */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <Card className="bg-card border-2 border-accent/20 overflow-hidden">
              <CardContent className="p-6 md:p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 rounded-xl bg-accent/10">
                    <Users className="h-6 w-6 text-accent" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-foreground">What You'll Get</h3>
                    <p className="text-sm text-muted-foreground">Instant access after submission</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  {benefits.map((benefit, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-traffic-green/10 text-traffic-green shrink-0">
                        <benefit.icon className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground text-sm">{benefit.title}</h4>
                        <p className="text-xs text-muted-foreground">{benefit.description}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 p-4 rounded-lg bg-muted/50 border border-border">
                  <div className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-traffic-green" />
                    <span className="text-muted-foreground">
                      <strong className="text-foreground">100% anonymous</strong> — your data is aggregated, never shared individually
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Right: CTA */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <Card className="bg-gradient-to-br from-accent/10 via-primary/5 to-background border-2 border-accent/30 overflow-hidden">
              <CardContent className="p-6 md:p-8 text-center">
                <div className="mb-6">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent/20 mb-4">
                    <BarChart3 className="h-8 w-8 text-accent" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground mb-2">
                    Join 200+ Ohio Agencies
                  </h3>
                  <p className="text-muted-foreground">
                    Sharing data to build better compensation benchmarks
                  </p>
                </div>

                <div className="space-y-4">
                  <Link to="/industry-analytics?tab=survey" className="block">
                    <Button size="lg" className="w-full gap-2 bg-accent hover:bg-accent/90 text-accent-foreground h-14 text-lg">
                      <Sparkles className="h-5 w-5" />
                      Take the Survey
                      <ArrowRight className="h-5 w-5" />
                    </Button>
                  </Link>
                  
                  <Link to="/industry-analytics?tab=survey" className="block">
                    <Button size="lg" variant="outline" className="w-full gap-2 h-12">
                      <TrendingUp className="h-4 w-4" />
                      Preview Demo Data
                    </Button>
                  </Link>
                </div>

                <div className="mt-6 flex flex-wrap justify-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3 text-traffic-green" />
                    2-minute survey
                  </span>
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3 text-traffic-green" />
                    No account required
                  </span>
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3 text-traffic-green" />
                    Instant results
                  </span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
