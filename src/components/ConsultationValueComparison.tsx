import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { 
  Check, 
  X, 
  Sparkles, 
  Users, 
  Clock, 
  Target, 
  Shield, 
  Headphones,
  ArrowRight,
  Star,
  Award
} from "lucide-react";
import { motion } from "framer-motion";

const comparisonData = [
  {
    feature: "Compliance Assessment Tools",
    appAlone: true,
    withConsultation: true,
    description: "SCALE Snapshot, calendars, trackers"
  },
  {
    feature: "Self-Paced Training",
    appAlone: true,
    withConsultation: true,
    description: "Training modules, case studies"
  },
  {
    feature: "Personalized Compliance Roadmap",
    appAlone: false,
    withConsultation: true,
    description: "Custom plan based on your agency"
  },
  {
    feature: "1-on-1 Expert Guidance",
    appAlone: false,
    withConsultation: true,
    description: "Direct access to compliance experts"
  },
  {
    feature: "Audit Preparation Support",
    appAlone: false,
    withConsultation: true,
    description: "Pre-visit coaching & mock audits"
  },
  {
    feature: "Policy & Procedure Review",
    appAlone: false,
    withConsultation: true,
    description: "Expert review of your documentation"
  },
  {
    feature: "Faster Certification Timeline",
    appAlone: false,
    withConsultation: true,
    description: "Accelerated path with expert shortcuts"
  },
  {
    feature: "Ongoing Compliance Coaching",
    appAlone: false,
    withConsultation: true,
    description: "Regular check-ins & accountability"
  },
];

const consultationBenefits = [
  {
    icon: Target,
    title: "Personalized Roadmap",
    description: "Custom compliance plan tailored to your agency's unique situation and goals"
  },
  {
    icon: Clock,
    title: "Faster Certification",
    description: "Reduce time to certification by up to 60% with expert guidance"
  },
  {
    icon: Shield,
    title: "Audit Preparation",
    description: "Direct help preparing for DODD site visits with mock audits"
  },
  {
    icon: Headphones,
    title: "Ongoing Coaching",
    description: "Regular check-ins and accountability to keep you on track"
  },
];

export function ConsultationValueComparison() {
  return (
    <section className="py-16 bg-gradient-to-b from-background to-muted/30">
      <div className="container px-4 max-w-6xl mx-auto">
        <motion.div 
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <Badge variant="secondary" className="mb-4">
            <Sparkles className="h-3 w-3 mr-1" />
            Why Work With Us
          </Badge>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
            App Alone vs. App + Consultation
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Our tools are powerful on their own, but combining them with expert consultation 
            accelerates your success and reduces costly mistakes.
          </p>
        </motion.div>

        {/* Comparison Table */}
        <motion.div 
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Card className="overflow-hidden">
            <CardHeader className="bg-muted/50">
              <div className="grid grid-cols-3 gap-2 sm:gap-4 items-center">
                <CardTitle className="text-base sm:text-lg">Feature</CardTitle>
                <div className="text-center">
                  <Badge variant="outline" className="font-semibold text-[10px] sm:text-xs whitespace-nowrap">
                    App Alone
                  </Badge>
                </div>
                <div className="text-center">
                  <Badge className="bg-primary font-semibold text-[10px] sm:text-xs whitespace-nowrap">
                    <Star className="h-3 w-3 mr-1 shrink-0" />
                    <span className="hidden sm:inline">App + Consultation</span>
                    <span className="sm:hidden">App + Consult</span>
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {comparisonData.map((item, index) => (
                <div 
                  key={index}
                  className={`grid grid-cols-3 gap-4 items-center p-4 ${
                    index % 2 === 0 ? "bg-background" : "bg-muted/30"
                  }`}
                >
                  <div>
                    <p className="font-medium text-foreground">{item.feature}</p>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  </div>
                  <div className="text-center">
                    {item.appAlone ? (
                      <Check className="h-5 w-5 text-[hsl(var(--traffic-green))] mx-auto" />
                    ) : (
                      <X className="h-5 w-5 text-muted-foreground/50 mx-auto" />
                    )}
                  </div>
                  <div className="text-center">
                    <Check className="h-5 w-5 text-[hsl(var(--traffic-green))] mx-auto" />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        {/* Benefits Grid */}
        <motion.div 
          className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {consultationBenefits.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <motion.div
                key={index}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="h-full border-border/50 hover:border-primary/50 transition-colors">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="font-semibold text-foreground mb-2">{benefit.title}</h3>
                    <p className="text-sm text-muted-foreground">{benefit.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Enterprise Bonus */}
        <motion.div 
          className="bg-gradient-to-r from-accent/20 to-primary/20 rounded-xl p-6 mb-12 border border-accent/30"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.25 }}
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center">
                <Award className="h-6 w-6 text-accent" />
              </div>
              <div>
                <h4 className="font-bold text-foreground">Enterprise Access FREE</h4>
                <p className="text-sm text-muted-foreground">
                  Included with any 6-month consultation package ($2,094 value)
                </p>
              </div>
            </div>
            <Badge className="bg-accent text-accent-foreground text-sm px-4 py-2">
              Best Value
            </Badge>
          </div>
        </motion.div>

        {/* CTA Section */}
        <motion.div 
          className="bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 rounded-2xl p-8 md:p-12 text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <Award className="h-6 w-6 text-accent" />
            <span className="text-sm font-semibold text-accent uppercase tracking-wide">
              Recommended
            </span>
          </div>
          <h3 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-4">
            Ready to Accelerate Your Compliance Journey?
          </h3>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            Schedule a free consultation to discover how our expert team can create a 
            personalized roadmap for your agency's success. <strong>6-month packages include FREE Enterprise access!</strong>
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="gap-2">
              <Link to="/consultation">
                <Users className="h-4 w-4" />
                Schedule Free Consultation
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/pricing">
                View Pricing Plans
              </Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
