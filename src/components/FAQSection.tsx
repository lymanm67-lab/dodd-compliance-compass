import { useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { HelpCircle, ChevronDown, ChevronUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const faqs = [
  {
    question: "How often should I complete the Compliance Snapshot?",
    answer: "We recommend completing a snapshot quarterly, or whenever you have a significant change in operations, staffing, or after receiving any citations. This keeps your readiness score current and helps you track improvement over time."
  },
  {
    question: "What happens if I get a citation during a DODD survey?",
    answer: "Don't panic. Our POC Helper tool walks you through creating a solid Plan of Correction step-by-step. You'll identify root causes, corrective actions, responsible parties, and verification methods—all formatted correctly for submission."
  },
  {
    question: "How do I keep track of staff training and certifications?",
    answer: "Our Certification Tracker lets you add all staff members, assign required certifications (like CPR, First Aid, Delegated Nursing), and set expiration dates. You'll get automatic reminders before certifications expire, so you're never caught off-guard."
  },
  {
    question: "Is my agency too small to need compliance tools?",
    answer: "Actually, smaller agencies often benefit the most! Without a dedicated compliance officer, it's easy for training gaps and documentation issues to slip through the cracks. Our tools give you the structure of a compliance department without the overhead."
  },
  {
    question: "What's the difference between this and a formal audit?",
    answer: "The Compliance Snapshot is a self-assessment tool designed to help you prepare—not replace—official surveys. Think of it as a practice run that highlights areas needing attention before the real review happens."
  },
  {
    question: "How do I handle staff turnover without losing compliance progress?",
    answer: "Our Staff Onboarding Workflow ensures every new hire completes all required steps—background checks, orientation, training modules—before they start. You can export printable checklists and track completion in real-time."
  },
  {
    question: "Can I share my compliance status with my leadership team?",
    answer: "Yes! You can export PDF reports of your snapshot results, share your dashboard link with team members, and even set up accountability partners who receive progress updates on your I-Will commitments."
  },
  {
    question: "What if I'm not sure about a question in the snapshot?",
    answer: "Each question includes guidance tips, and many have audio explanations. If you're truly unsure, mark it as 'yellow' (partially in place) and add a note. It's better to be honest than to guess—that's how you improve."
  }
];

const INITIAL_VISIBLE_COUNT = 3;

export function FAQSection() {
  const [showAll, setShowAll] = useState(false);
  
  const visibleFaqs = showAll ? faqs : faqs.slice(0, INITIAL_VISIBLE_COUNT);
  const hiddenCount = faqs.length - INITIAL_VISIBLE_COUNT;

  return (
    <section className="py-16 md:py-24 bg-secondary">
      <div className="container px-4">
        <div className="text-center mb-12">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-4">
            <HelpCircle className="h-4 w-4" />
            FREQUENTLY ASKED QUESTIONS
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
            Common Compliance Concerns
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Get answers to the questions agency owners ask most about staying compliant and audit-ready.
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="space-y-4">
            <AnimatePresence mode="sync">
              {visibleFaqs.map((faq, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2, delay: index >= INITIAL_VISIBLE_COUNT ? (index - INITIAL_VISIBLE_COUNT) * 0.05 : 0 }}
                >
                  <AccordionItem 
                    value={`item-${index}`}
                    className="bg-card border border-border rounded-lg px-6 data-[state=open]:shadow-md transition-shadow"
                  >
                    <AccordionTrigger className="text-left font-semibold text-foreground hover:no-underline py-5">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground pb-5">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                </motion.div>
              ))}
            </AnimatePresence>
          </Accordion>

          {/* See More / See Less Button */}
          {hiddenCount > 0 && (
            <motion.div 
              className="flex justify-center mt-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <Button
                variant="outline"
                onClick={() => setShowAll(!showAll)}
                className="gap-2 border-border/50 hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                {showAll ? (
                  <>
                    <ChevronUp className="w-4 h-4" />
                    See Less
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-4 h-4" />
                    See More ({hiddenCount} more questions)
                  </>
                )}
              </Button>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
