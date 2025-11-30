import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
import { 
  MessageSquarePlus, 
  Bug, 
  Lightbulb, 
  HelpCircle, 
  Send, 
  X,
  CheckCircle2,
  Sparkles
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

type FeedbackType = "bug" | "suggestion" | "question" | "other";

interface FeedbackTypeOption {
  value: FeedbackType;
  label: string;
  icon: React.ReactNode;
  placeholder: string;
}

const feedbackTypes: FeedbackTypeOption[] = [
  {
    value: "bug",
    label: "Bug Report",
    icon: <Bug className="h-4 w-4" />,
    placeholder: "Describe the bug and steps to reproduce it...",
  },
  {
    value: "suggestion",
    label: "Feature Suggestion",
    icon: <Lightbulb className="h-4 w-4" />,
    placeholder: "What feature would make this better for you?",
  },
  {
    value: "question",
    label: "Question",
    icon: <HelpCircle className="h-4 w-4" />,
    placeholder: "What would you like to know?",
  },
  {
    value: "other",
    label: "Other Feedback",
    icon: <MessageSquarePlus className="h-4 w-4" />,
    placeholder: "Share any other thoughts...",
  },
];

export function BetaFeedbackWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [feedbackType, setFeedbackType] = useState<FeedbackType>("suggestion");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const selectedType = feedbackTypes.find((t) => t.value === feedbackType);

  const handleSubmit = async () => {
    if (!message.trim()) {
      toast.error("Please enter your feedback");
      return;
    }

    setIsSubmitting(true);

    // Simulate submission - in production, this would send to your backend
    await new Promise((resolve) => setTimeout(resolve, 800));

    // Store feedback locally for now
    const feedback = {
      type: feedbackType,
      message,
      email: email || "anonymous",
      timestamp: new Date().toISOString(),
      url: window.location.pathname,
      userAgent: navigator.userAgent,
    };

    const existingFeedback = JSON.parse(
      localStorage.getItem("beta-feedback") || "[]"
    );
    existingFeedback.push(feedback);
    localStorage.setItem("beta-feedback", JSON.stringify(existingFeedback));

    setIsSubmitting(false);
    setIsSubmitted(true);

    setTimeout(() => {
      setIsOpen(false);
      setIsSubmitted(false);
      setMessage("");
      setEmail("");
      setFeedbackType("suggestion");
      toast.success("Thank you for your feedback!", {
        description: "Your input helps us improve the platform.",
      });
    }, 1500);
  };

  const handleClose = () => {
    setIsOpen(false);
    setIsSubmitted(false);
    setMessage("");
    setEmail("");
  };

  return (
    <>
      {/* Floating Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <Popover open={isExpanded} onOpenChange={setIsExpanded}>
          <PopoverTrigger asChild>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                onClick={() => setIsOpen(true)}
                size="lg"
                className="rounded-full h-14 w-14 shadow-lg bg-primary hover:bg-primary/90 p-0"
                aria-label="Send feedback"
              >
                <MessageSquarePlus className="h-6 w-6" />
              </Button>
            </motion.div>
          </PopoverTrigger>
          <PopoverContent 
            side="top" 
            align="end" 
            className="w-auto p-2"
            onOpenAutoFocus={(e) => e.preventDefault()}
          >
            <div className="flex items-center gap-2 text-sm">
              <Sparkles className="h-4 w-4 text-primary" />
              <span>Help us improve! Share your feedback</span>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {/* Feedback Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md">
          <AnimatePresence mode="wait">
            {isSubmitted ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="py-8 text-center"
              >
                <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Thank You!</h3>
                <p className="text-muted-foreground text-sm">
                  Your feedback has been submitted successfully.
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <MessageSquarePlus className="h-5 w-5 text-primary" />
                    Beta Feedback
                  </DialogTitle>
                  <DialogDescription>
                    Help us improve! Report bugs, suggest features, or ask questions.
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                  {/* Feedback Type Selection */}
                  <div className="space-y-2">
                    <Label>What type of feedback?</Label>
                    <RadioGroup
                      value={feedbackType}
                      onValueChange={(v) => setFeedbackType(v as FeedbackType)}
                      className="grid grid-cols-2 gap-2"
                    >
                      {feedbackTypes.map((type) => (
                        <Label
                          key={type.value}
                          htmlFor={type.value}
                          className={cn(
                            "flex items-center gap-2 rounded-lg border p-3 cursor-pointer transition-colors",
                            feedbackType === type.value
                              ? "border-primary bg-primary/5"
                              : "border-border hover:bg-muted/50"
                          )}
                        >
                          <RadioGroupItem
                            value={type.value}
                            id={type.value}
                            className="sr-only"
                          />
                          {type.icon}
                          <span className="text-sm font-medium">{type.label}</span>
                        </Label>
                      ))}
                    </RadioGroup>
                  </div>

                  {/* Message */}
                  <div className="space-y-2">
                    <Label htmlFor="message">Your Feedback</Label>
                    <Textarea
                      id="message"
                      placeholder={selectedType?.placeholder}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      rows={4}
                      className="resize-none"
                    />
                  </div>

                  {/* Email (optional) */}
                  <div className="space-y-2">
                    <Label htmlFor="email">
                      Email (optional)
                      <span className="text-muted-foreground font-normal ml-1">
                        - for follow-up
                      </span>
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="your@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  {/* Current Page Info */}
                  <p className="text-xs text-muted-foreground">
                    Submitting from: {window.location.pathname}
                  </p>

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      onClick={handleClose}
                      className="flex-1"
                    >
                      <X className="h-4 w-4 mr-2" />
                      Cancel
                    </Button>
                    <Button
                      onClick={handleSubmit}
                      disabled={isSubmitting || !message.trim()}
                      className="flex-1"
                    >
                      <Send className="h-4 w-4 mr-2" />
                      {isSubmitting ? "Sending..." : "Submit"}
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>
    </>
  );
}
