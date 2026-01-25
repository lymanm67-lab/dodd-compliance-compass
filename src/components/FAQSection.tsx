import { useState, useMemo } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { HelpCircle, ChevronDown, ChevronUp, Search, X, Send, MessageSquarePlus, Loader2, CheckCircle, Flame, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

type FAQCategory = "all" | "assessments" | "citations" | "training" | "documentation" | "general";

interface FAQ {
  question: string;
  answer: string;
  category: FAQCategory;
  isPopular?: boolean;
  isNew?: boolean;
}

const categories: { value: FAQCategory; label: string }[] = [
  { value: "all", label: "All" },
  { value: "assessments", label: "Assessments" },
  { value: "citations", label: "Citations & POCs" },
  { value: "training", label: "Training" },
  { value: "documentation", label: "Documentation" },
  { value: "general", label: "General" },
];

const faqs: FAQ[] = [
  {
    question: "How often should I complete the Compliance Snapshot?",
    answer: "We recommend completing a snapshot quarterly, or whenever you have a significant change in operations, staffing, or after receiving any citations. This keeps your readiness score current and helps you track improvement over time.",
    category: "assessments",
    isPopular: true
  },
  {
    question: "What happens if I get a citation during a DODD survey?",
    answer: "Don't panic. Our POC Helper tool walks you through creating a solid Plan of Correction step-by-step. You'll identify root causes, corrective actions, responsible parties, and verification methods—all formatted correctly for submission.",
    category: "citations",
    isPopular: true
  },
  {
    question: "How do I keep track of staff training and certifications?",
    answer: "Our Certification Tracker lets you add all staff members, assign required certifications (like CPR, First Aid, Delegated Nursing), and set expiration dates. You'll get automatic reminders before certifications expire, so you're never caught off-guard.",
    category: "training",
    isNew: true
  },
  {
    question: "Is my agency too small to need compliance tools?",
    answer: "Actually, smaller agencies often benefit the most! Without a dedicated compliance officer, it's easy for training gaps and documentation issues to slip through the cracks. Our tools give you the structure of a compliance department without the overhead.",
    category: "general"
  },
  {
    question: "What's the difference between this and a formal audit?",
    answer: "The Compliance Snapshot is a self-assessment tool designed to help you prepare—not replace—official surveys. Think of it as a practice run that highlights areas needing attention before the real review happens.",
    category: "assessments"
  },
  {
    question: "How do I handle staff turnover without losing compliance progress?",
    answer: "Our Staff Onboarding Workflow ensures every new hire completes all required steps—background checks, orientation, training modules—before they start. You can export printable checklists and track completion in real-time.",
    category: "training",
    isNew: true
  },
  {
    question: "Can I share my compliance status with my leadership team?",
    answer: "Yes! You can export PDF reports of your snapshot results, share your dashboard link with team members, and even set up accountability partners who receive progress updates on your I-Will commitments.",
    category: "documentation"
  },
  {
    question: "What if I'm not sure about a question in the snapshot?",
    answer: "Each question includes guidance tips, and many have audio explanations. If you're truly unsure, mark it as 'yellow' (partially in place) and add a note. It's better to be honest than to guess—that's how you improve.",
    category: "assessments",
    isPopular: true
  }
];

const INITIAL_VISIBLE_COUNT = 3;

// Validation schema for FAQ submission
const faqSubmissionSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100, "Name must be less than 100 characters"),
  email: z.string().trim().email("Please enter a valid email").max(255, "Email must be less than 255 characters"),
  question: z.string().trim().min(10, "Question must be at least 10 characters").max(1000, "Question must be less than 1000 characters"),
  category: z.enum(["assessments", "citations", "training", "documentation", "general"])
});

export function FAQSection() {
  const [showAll, setShowAll] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<FAQCategory>("all");
  
  // FAQ Submission form state
  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    question: "",
    category: "general" as Exclude<FAQCategory, "all">
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const filteredFaqs = useMemo(() => {
    return faqs.filter((faq) => {
      const matchesSearch = searchQuery === "" || 
        faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = selectedCategory === "all" || faq.category === selectedCategory;
      
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory]);

  const visibleFaqs = showAll ? filteredFaqs : filteredFaqs.slice(0, INITIAL_VISIBLE_COUNT);
  const hiddenCount = filteredFaqs.length - INITIAL_VISIBLE_COUNT;
  const hasActiveFilters = searchQuery !== "" || selectedCategory !== "all";

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
  };

  const handleFormChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  const handleSubmitQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors({});

    // Validate form data
    const result = faqSubmissionSchema.safeParse(formData);
    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          errors[err.path[0] as string] = err.message;
        }
      });
      setFormErrors(errors);
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from('faq_submissions')
        .insert({
          name: result.data.name,
          email: result.data.email,
          category: result.data.category,
          question: result.data.question,
        });

      if (error) throw error;
      
      setSubmitSuccess(true);
      toast.success("Question submitted! We'll review it and may add it to our FAQ.");
      
      // Reset form after delay
      setTimeout(() => {
        setFormData({ name: "", email: "", question: "", category: "general" });
        setShowSubmitForm(false);
        setSubmitSuccess(false);
      }, 2000);
    } catch (error) {
      console.error('FAQ submission error:', error);
      toast.error("Failed to submit question. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const submissionCategories = categories.filter(c => c.value !== "all");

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
          {/* Search Input */}
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search questions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-10 bg-card border-border"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap gap-2 mb-6 justify-center">
            {categories.map((category) => (
              <Badge
                key={category.value}
                variant={selectedCategory === category.value ? "default" : "outline"}
                className={`cursor-pointer transition-all px-3 py-1.5 text-sm ${
                  selectedCategory === category.value
                    ? "bg-primary text-primary-foreground hover:bg-primary/90"
                    : "hover:bg-primary/10 hover:text-primary"
                }`}
                onClick={() => setSelectedCategory(category.value)}
              >
                {category.label}
              </Badge>
            ))}
          </div>

          {/* Active Filters & Results Count */}
          {hasActiveFilters && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-between mb-4 text-sm text-muted-foreground"
            >
              <span>
                {filteredFaqs.length} {filteredFaqs.length === 1 ? "result" : "results"} found
              </span>
              <button
                onClick={clearFilters}
                className="text-primary hover:underline flex items-center gap-1"
              >
                <X className="h-3 w-3" />
                Clear filters
              </button>
            </motion.div>
          )}

          {/* FAQ List */}
          <Accordion type="single" collapsible className="space-y-4">
            <AnimatePresence mode="sync">
              {visibleFaqs.length > 0 ? (
                visibleFaqs.map((faq, index) => (
                  <motion.div
                    key={`${faq.question}-${index}`}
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
                        <div className="flex items-start gap-3 pr-4 flex-1">
                          <span className="flex-1">{faq.question}</span>
                          <div className="flex items-center gap-2 shrink-0">
                            {faq.isPopular && (
                              <Badge variant="popular" className="text-xs gap-1 px-2 py-0.5">
                                <Flame className="h-3 w-3" />
                                Popular
                              </Badge>
                            )}
                            {faq.isNew && (
                              <Badge variant="new" className="text-xs gap-1 px-2 py-0.5">
                                <Sparkles className="h-3 w-3" />
                                New
                              </Badge>
                            )}
                          </div>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground pb-5">
                        <div className="space-y-3">
                          <p>{faq.answer}</p>
                          <Badge variant="secondary" className="text-xs">
                            {categories.find(c => c.value === faq.category)?.label}
                          </Badge>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  </motion.div>
                ))
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-12 text-muted-foreground"
                >
                  <HelpCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-medium">No questions found</p>
                  <p className="text-sm mt-1">Try adjusting your search or filter</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={clearFilters}
                    className="mt-4"
                  >
                    Clear filters
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </Accordion>

          {/* See More / See Less Button */}
          {hiddenCount > 0 && !hasActiveFilters && (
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

          {/* Submit a Question Section */}
          <motion.div 
            className="mt-12 pt-8 border-t border-border"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <AnimatePresence mode="wait">
              {!showSubmitForm ? (
                <motion.div
                  key="cta"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center"
                >
                  <p className="text-muted-foreground mb-4">
                    Can't find what you're looking for?
                  </p>
                  <Button
                    onClick={() => setShowSubmitForm(true)}
                    className="gap-2"
                  >
                    <MessageSquarePlus className="h-4 w-4" />
                    Submit a Question
                  </Button>
                </motion.div>
              ) : (
                <motion.div
                  key="form"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <Card className="bg-card/50 backdrop-blur-sm">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-xl flex items-center gap-2">
                            <MessageSquarePlus className="h-5 w-5 text-primary" />
                            Submit a Question
                          </CardTitle>
                          <CardDescription>
                            Ask a compliance question and we may add it to our FAQ
                          </CardDescription>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setShowSubmitForm(false)}
                          className="h-8 w-8"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {submitSuccess ? (
                        <motion.div
                          initial={{ scale: 0.9, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className="text-center py-8"
                        >
                          <CheckCircle className="h-16 w-16 text-traffic-green mx-auto mb-4" />
                          <p className="text-lg font-medium text-foreground">Question Submitted!</p>
                          <p className="text-muted-foreground mt-1">
                            We'll review your question and may add it to our FAQ.
                          </p>
                        </motion.div>
                      ) : (
                        <form onSubmit={handleSubmitQuestion} className="space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="faq-name">Your Name</Label>
                              <Input
                                id="faq-name"
                                placeholder="John Doe"
                                value={formData.name}
                                onChange={(e) => handleFormChange("name", e.target.value)}
                                className={formErrors.name ? "border-destructive" : ""}
                              />
                              {formErrors.name && (
                                <p className="text-xs text-destructive">{formErrors.name}</p>
                              )}
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="faq-email">Email Address</Label>
                              <Input
                                id="faq-email"
                                type="email"
                                placeholder="john@agency.com"
                                value={formData.email}
                                onChange={(e) => handleFormChange("email", e.target.value)}
                                className={formErrors.email ? "border-destructive" : ""}
                              />
                              {formErrors.email && (
                                <p className="text-xs text-destructive">{formErrors.email}</p>
                              )}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="faq-category">Category</Label>
                            <div className="flex flex-wrap gap-2">
                              {submissionCategories.map((cat) => (
                                <Badge
                                  key={cat.value}
                                  variant={formData.category === cat.value ? "default" : "outline"}
                                  className={`cursor-pointer transition-all px-3 py-1.5 text-sm ${
                                    formData.category === cat.value
                                      ? "bg-primary text-primary-foreground"
                                      : "hover:bg-primary/10"
                                  }`}
                                  onClick={() => handleFormChange("category", cat.value)}
                                >
                                  {cat.label}
                                </Badge>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="faq-question">Your Question</Label>
                            <Textarea
                              id="faq-question"
                              placeholder="What compliance topic would you like us to address?"
                              value={formData.question}
                              onChange={(e) => handleFormChange("question", e.target.value)}
                              className={`min-h-[120px] ${formErrors.question ? "border-destructive" : ""}`}
                            />
                            {formErrors.question && (
                              <p className="text-xs text-destructive">{formErrors.question}</p>
                            )}
                            <p className="text-xs text-muted-foreground text-right">
                              {formData.question.length}/1000
                            </p>
                          </div>

                          <div className="flex gap-3 pt-2">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => setShowSubmitForm(false)}
                              className="flex-1"
                            >
                              Cancel
                            </Button>
                            <Button
                              type="submit"
                              disabled={isSubmitting}
                              className="flex-1 gap-2"
                            >
                              {isSubmitting ? (
                                <>
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                  Submitting...
                                </>
                              ) : (
                                <>
                                  <Send className="h-4 w-4" />
                                  Submit Question
                                </>
                              )}
                            </Button>
                          </div>
                        </form>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
