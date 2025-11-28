import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BarChart3, Users, Star, TrendingUp, Calendar, ThumbsUp } from "lucide-react";

const surveyMetrics = [
  {
    label: "Event Met Expectations",
    score: 4.8,
    percentage: 96,
    responses: 10,
  },
  {
    label: "Information Relevance",
    score: 4.7,
    percentage: 94,
    responses: 10,
  },
  {
    label: "Networking Value",
    score: 4.6,
    percentage: 92,
    responses: 10,
  },
  {
    label: "Testimonial Credibility",
    score: 4.8,
    percentage: 96,
    responses: 10,
  },
  {
    label: "Likely to Attend Future Events",
    score: 4.9,
    percentage: 98,
    responses: 10,
  },
];

const eventHighlights = [
  { icon: Users, value: "100%", label: "Attendee Satisfaction" },
  { icon: Star, value: "4.8/5", label: "Average Rating" },
  { icon: ThumbsUp, value: "98%", label: "Would Return" },
  { icon: TrendingUp, value: "10+", label: "Survey Responses" },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
    },
  },
};

export function SurveyResultsSection() {
  return (
    <section className="py-16 md:py-24 bg-secondary/50">
      <div className="container px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-4">
            <BarChart3 className="h-4 w-4" />
            EVENT FEEDBACK
          </div>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
            JumpStart Your Day Event Results
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Real feedback from our March 2024 "JumpStart Your Day" Breakfast Meet & Greet event
          </p>
        </motion.div>

        {/* Event Info Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex justify-center mb-8"
        >
          <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-accent/10 border border-accent/20">
            <Calendar className="h-5 w-5 text-accent" />
            <span className="text-sm font-medium text-foreground">
              March 14, 2024 • Breakfast Meet & Greet
            </span>
          </div>
        </motion.div>

        {/* Highlight Stats */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12"
        >
          {eventHighlights.map((highlight, index) => (
            <motion.div key={index} variants={itemVariants}>
              <Card className="bg-card border-border/50 hover:shadow-md transition-shadow">
                <CardContent className="pt-6 text-center">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                    <highlight.icon className="h-6 w-6 text-primary" />
                  </div>
                  <p className="text-2xl md:text-3xl font-bold text-foreground mb-1">
                    {highlight.value}
                  </p>
                  <p className="text-sm text-muted-foreground">{highlight.label}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Detailed Metrics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <Card className="bg-card border-border/50 overflow-hidden">
            <CardContent className="p-6 md:p-8">
              <h3 className="text-xl font-semibold text-foreground mb-6 flex items-center gap-2">
                <Star className="h-5 w-5 text-accent" />
                Survey Response Breakdown
              </h3>
              <div className="space-y-6">
                {surveyMetrics.map((metric, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    className="space-y-2"
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-foreground">
                        {metric.label}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">
                          {metric.score}/5
                        </span>
                        <span className="text-sm font-semibold text-primary">
                          {metric.percentage}%
                        </span>
                      </div>
                    </div>
                    <div className="relative">
                      <Progress 
                        value={metric.percentage} 
                        className="h-3 bg-muted"
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Attendee Feedback Quotes */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid md:grid-cols-3 gap-4 mt-8"
        >
          {[
            "They covered it all!",
            "Everything was great!",
            "We feel blessed to have you as part of our organization.",
          ].map((quote, index) => (
            <motion.div key={index} variants={itemVariants}>
              <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-accent/20 h-full">
                <CardContent className="pt-6 flex items-center justify-center min-h-[120px]">
                  <p className="text-center text-foreground italic font-medium">
                    "{quote}"
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
