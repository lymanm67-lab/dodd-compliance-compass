import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { AnimatedCounter, AnimatedValue } from "@/components/AnimatedCounter";
import { 
  TrendingUp, 
  Clock, 
  DollarSign, 
  Award,
  CheckCircle,
  Users,
  ArrowRight,
  BarChart3
} from "lucide-react";
import { motion } from "framer-motion";

// Aggregate metrics from all case studies
const aggregateMetrics = [
  {
    icon: CheckCircle,
    value: 100,
    displayValue: "100%",
    isPercentage: true,
    label: "Average Audit Readiness",
    description: "Clients achieve full compliance",
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
  {
    icon: Clock,
    value: 85,
    displayValue: "85%",
    isPercentage: true,
    label: "Time Saved",
    description: "On compliance administration",
    color: "text-accent",
    bgColor: "bg-accent/10",
  },
  {
    icon: DollarSign,
    value: 50000,
    displayValue: "$50K+",
    isPercentage: false,
    prefix: "$",
    suffix: "K+",
    label: "Average Savings",
    description: "Per agency annually",
    color: "text-[hsl(var(--traffic-green))]",
    bgColor: "bg-[hsl(var(--traffic-green))]/10",
  },
  {
    icon: Award,
    value: 0,
    displayValue: "0",
    isPercentage: false,
    label: "Citations",
    description: "On annual surveys",
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
];

const clientResults = [
  { agency: "Sunrise Care Services", result: "Zero citations", metric: "100% reduction", link: "/case-study/maria-johnson" },
  { agency: "Community Living Partners", result: "10+ hours saved weekly", metric: "90% time savings", link: "/case-study/david-chen" },
  { agency: "Helping Hands Agency", result: "100% audit ready", metric: "Year-round compliance", link: "/case-study/patricia-williams" },
  { agency: "Premier Support Services", result: "$50K+ saved", metric: "Avoided fines", link: "/case-study/robert-martinez" },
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
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
};

export function SuccessMetricsDashboard() {
  return (
    <section className="py-16 md:py-24 bg-muted/30">
      <div className="container px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-4">
            <BarChart3 className="h-4 w-4" />
            CLIENT SUCCESS METRICS
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
            Real Results from Real Agencies
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Aggregate data from our client success stories showing measurable compliance improvements.
          </p>
        </motion.div>

        {/* Aggregate Metrics */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12"
        >
          {aggregateMetrics.map((metric, index) => (
            <motion.div key={index} variants={itemVariants}>
              <Card className="text-center hover:shadow-lg transition-shadow h-full">
                <CardContent className="pt-6">
                  <div className={`w-12 h-12 rounded-xl ${metric.bgColor} flex items-center justify-center mx-auto mb-4`}>
                    <metric.icon className={`h-6 w-6 ${metric.color}`} />
                  </div>
                  <div className={`text-3xl md:text-4xl font-display font-bold ${metric.color}`}>
                    {metric.isPercentage ? (
                      <AnimatedCounter 
                        value={metric.value} 
                        suffix="%" 
                        className={metric.color}
                      />
                    ) : metric.value === 0 ? (
                      <AnimatedValue value="0" className={metric.color} />
                    ) : (
                      <AnimatedCounter 
                        value={50} 
                        prefix="$" 
                        suffix="K+" 
                        className={metric.color}
                      />
                    )}
                  </div>
                  <p className="font-semibold text-foreground mt-1">{metric.label}</p>
                  <p className="text-sm text-muted-foreground">{metric.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Client Results Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Individual Client Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {clientResults.map((client, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Link to={client.link} className="block group">
                      <div className="p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all">
                        <p className="font-semibold text-foreground group-hover:text-primary transition-colors">
                          {client.agency}
                        </p>
                        <p className="text-sm text-muted-foreground mt-1">{client.result}</p>
                        <Badge variant="secondary" className="mt-2 text-xs">
                          {client.metric}
                        </Badge>
                        <p className="text-xs text-primary mt-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          Read full case study
                          <ArrowRight className="h-3 w-3" />
                        </p>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mt-10"
        >
          <p className="text-muted-foreground mb-4">
            Ready to achieve similar results for your agency?
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild size="lg">
              <Link to="/snapshot">
                Start Free Snapshot
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link to="/about">
                View All Case Studies
              </Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
