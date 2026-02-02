import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { 
  HelpCircle, 
  Clock, 
  GraduationCap, 
  ShieldAlert, 
  Users,
  DollarSign,
  Sparkles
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

// FAQ items addressing common objections
const objectionFaqs = [
  {
    icon: Clock,
    question: "I don't have time for another system. How long does setup take?",
    answer: "Most agencies are up and running in under an hour. The Compliance Snapshot takes just 5 minutes, and you can import existing training records with a CSV. We designed COMPASS to save time, not add work—our average user reports saving 10+ hours per week on compliance tracking.",
    category: "time"
  },
  {
    icon: GraduationCap,
    question: "My staff struggles with new technology. Is this easy to use?",
    answer: "COMPASS was built for busy care providers, not tech experts. The interface uses plain language, visual status indicators (green/yellow/red), and step-by-step guidance. Staff members typically need less than 15 minutes to learn their workflows. Plus, we offer free training videos and live support.",
    category: "training"
  },
  {
    icon: ShieldAlert,
    question: "What if the system finds problems? Will that hurt us in an audit?",
    answer: "Self-identifying gaps is actually a strength—surveyors want to see proactive compliance. COMPASS findings are internal and confidential. When you fix issues before a survey, you demonstrate continuous quality improvement. That's what DODD wants to see.",
    category: "audit"
  },
  {
    icon: Users,
    question: "We have high turnover. How does COMPASS handle staff changes?",
    answer: "Staff turnover is exactly why you need COMPASS. Our onboarding workflows ensure new hires complete all requirements before they start. When someone leaves, their training history stays documented. Role-based requirements automatically apply to new staff—no manual tracking needed.",
    category: "turnover"
  },
  {
    icon: DollarSign,
    question: "Is this worth the investment for a small agency?",
    answer: "Small agencies often benefit most because you likely don't have a dedicated compliance officer. COMPASS gives you the structure of a compliance department without the overhead. Consider the cost of one citation vs. annual access. Most users see ROI within the first month through time savings alone.",
    category: "cost"
  },
  {
    icon: Sparkles,
    question: "How is this different from the spreadsheets we already use?",
    answer: "Spreadsheets can't send automatic reminders, link evidence to specific requirements, or generate audit-ready reports. They also create version control nightmares. COMPASS maintains a single source of truth with automatic alerts, built-in audit checklists, and instant export capabilities.",
    category: "comparison"
  }
];

export function ObjectionFAQ() {
  return (
    <section className="py-16 md:py-24 bg-secondary">
      <div className="container px-4">
        <motion.div
          className="max-w-3xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {/* Section Header */}
          <motion.div variants={itemVariants} className="text-center mb-10">
            <Badge variant="outline" className="mb-4 border-primary/50 text-primary">
              <HelpCircle className="w-3 h-3 mr-1" />
              Common Concerns
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Questions Every Agency Owner Asks
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              We've heard these concerns from hundreds of providers. Here's the honest answer to each.
            </p>
          </motion.div>

          {/* FAQ Accordion */}
          <motion.div variants={itemVariants}>
            <Accordion type="single" collapsible className="space-y-3">
              {objectionFaqs.map((faq, idx) => (
                <AccordionItem
                  key={idx}
                  value={`objection-${idx}`}
                  className="bg-card border border-border rounded-xl px-6 data-[state=open]:shadow-md transition-all data-[state=open]:border-primary/30"
                >
                  <AccordionTrigger className="text-left font-semibold text-foreground hover:no-underline py-5">
                    <div className="flex items-center gap-3 pr-4">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <faq.icon className="w-5 h-5 text-primary" />
                      </div>
                      <span className="flex-1">{faq.question}</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground pb-5 pl-[52px]">
                    <p className="leading-relaxed">{faq.answer}</p>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </motion.div>

          {/* Bottom Note */}
          <motion.div 
            variants={itemVariants}
            className="mt-8 text-center"
          >
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="py-4 px-6">
                <p className="text-sm text-muted-foreground">
                  Still have questions? <a href="/consultation" className="text-primary font-medium hover:underline">Book a free demo</a> and 
                  we'll walk through your specific situation.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
