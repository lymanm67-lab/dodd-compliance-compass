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
  Plug,
  ShieldCheck,
  Repeat,
  RefreshCw,
  FileSignature,
} from "lucide-react";
import { Link } from "react-router-dom";

const faqs = [
  {
    icon: Plug,
    question: "Does FocusOS integrate directly with MARS, ARC, or PAWS?",
    answer:
      "Honestly: no vendor does — including Therap, CareCloud, or MITC. Ohio DODD's state and county portals are closed systems with no public API. What FocusOS does instead is generate upload-ready files (CSV, PDF, 837P) formatted to match each portal's exact schema, plus reconciliation reports so your team stops double-entering data.",
  },
  {
    icon: ShieldCheck,
    question: "Is my client PHI safe? Are you HIPAA-compliant?",
    answer:
      "Yes. FocusOS enforces 256-bit AES encryption in transit and at rest, mandatory HIPAA acknowledgment for every user before first access, row-level data isolation between agencies, and comprehensive audit logging on every PHI interaction. See the full safeguards on our security page.",
    cta: { label: "View Security & HIPAA Documentation", href: "/security-compliance" },
  },
  {
    icon: Repeat,
    question: "Do I have to enter data twice?",
    answer:
      "No. FocusOS is your system of record — staff data, client data, billing, training, incidents, and care plans live here once. When it's time to upload to ARC or submit to MARS, our exports auto-generate from the data you've already captured. The only manual step is uploading the file to the destination portal.",
  },
  {
    icon: RefreshCw,
    question: "What if a state portal changes its upload format?",
    answer:
      "We monitor DODD policy bulletins and portal release notes weekly. When MARS, ARC, or any tracked system updates its schema, we push the new export template to all customers automatically — no action required on your end.",
  },
  {
    icon: FileSignature,
    question: "Can I get a Business Associate Agreement (BAA)?",
    answer:
      "Yes. As a HIPAA-covered platform handling PHI, we sign BAAs with every paying agency. Email info@focuseddriven.com to request a BAA — we typically return a signed copy within 1 business day.",
  },
];

export function IntegrationsFAQ() {
  return (
    <section className="py-16 md:py-20 bg-secondary/30">
      <div className="container px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl mx-auto"
        >
          <div className="text-center mb-10">
            <Badge variant="outline" className="mb-4 border-primary/50 text-primary">
              <HelpCircle className="w-3 h-3 mr-1" />
              Honest Answers
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              The Two Questions Every Provider Asks
            </h2>
            <p className="text-lg text-muted-foreground">
              We hear these objections constantly. Here's the straight talk.
            </p>
          </div>

          <Accordion type="single" collapsible className="space-y-3">
            {faqs.map((faq, idx) => (
              <AccordionItem
                key={idx}
                value={`faq-${idx}`}
                className="bg-card border border-border rounded-xl px-6 data-[state=open]:shadow-md data-[state=open]:border-primary/30"
              >
                <AccordionTrigger className="text-left font-semibold hover:no-underline py-5">
                  <div className="flex items-center gap-3 pr-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <faq.icon className="w-5 h-5 text-primary" />
                    </div>
                    <span className="flex-1">{faq.question}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-5 pl-[52px] space-y-3">
                  <p className="leading-relaxed">{faq.answer}</p>
                  {faq.cta && (
                    <Link
                      to={faq.cta.href}
                      className="inline-flex items-center text-sm text-primary font-medium hover:underline"
                    >
                      {faq.cta.label} →
                    </Link>
                  )}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          <Card className="mt-8 bg-primary/5 border-primary/20">
            <CardContent className="py-5 px-6 text-center">
              <p className="text-sm text-muted-foreground">
                Question not answered?{" "}
                <Link to="/scheduling" className="text-primary font-medium hover:underline">
                  Talk to our integrations team →
                </Link>
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}
