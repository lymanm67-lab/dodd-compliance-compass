import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Loader2, Bot, Sparkles, ArrowRight, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface IdeaDescriptionAssistantProps {
  category: string;
  onDescriptionGenerated: (description: string) => void;
  onClose: () => void;
}

interface AssistantQuestion {
  id: string;
  question: string;
  type: "choice" | "text";
  options?: string[];
  placeholder?: string;
}

const CATEGORY_QUESTIONS: Record<string, AssistantQuestion[]> = {
  new_service: [
    {
      id: "service_type",
      question: "What type of service do you want to add?",
      type: "choice",
      options: ["Adult Day Services", "Remote Support", "Transportation", "Supported Employment", "Respite Care", "Other"]
    },
    {
      id: "demand_source",
      question: "What's driving this idea?",
      type: "choice",
      options: ["Family requests", "Waitlist demand", "County Board suggestion", "Revenue opportunity", "Expanding current services"]
    },
    {
      id: "current_capacity",
      question: "Do you have staff with relevant experience?",
      type: "choice",
      options: ["Yes, multiple staff", "Yes, 1-2 staff", "No, would need to hire", "Would need training"]
    },
    {
      id: "target_county",
      question: "Which county or area would you serve?",
      type: "text",
      placeholder: "e.g., Franklin County, Central Ohio"
    }
  ],
  expand_county: [
    {
      id: "target_county",
      question: "Which county do you want to expand into?",
      type: "text",
      placeholder: "e.g., Delaware County"
    },
    {
      id: "referral_count",
      question: "How many referrals have you had from this area?",
      type: "choice",
      options: ["1-2 referrals", "3-5 referrals", "6-10 referrals", "10+ referrals", "None yet, but there's demand"]
    },
    {
      id: "current_services",
      question: "What services would you offer there?",
      type: "choice",
      options: ["Same as current", "Subset of current", "New services for that area", "Not sure yet"]
    },
    {
      id: "staffing_plan",
      question: "How would you staff this expansion?",
      type: "choice",
      options: ["Hire new DSPs", "Relocate current staff", "Contract workers", "Combination"]
    }
  ],
  staffing_change: [
    {
      id: "change_type",
      question: "What type of staffing change are you considering?",
      type: "choice",
      options: ["Shift schedule change", "Add new positions", "Restructure roles", "Change ratios", "Overtime reduction"]
    },
    {
      id: "current_problem",
      question: "What problem are you trying to solve?",
      type: "choice",
      options: ["High turnover", "Overtime costs", "Coverage gaps", "Quality issues", "Staff burnout"]
    },
    {
      id: "staff_affected",
      question: "How many staff would be affected?",
      type: "choice",
      options: ["1-5 staff", "6-10 staff", "11-20 staff", "20+ staff"]
    },
    {
      id: "implementation",
      question: "When would you want to implement this?",
      type: "choice",
      options: ["Immediately", "Within 30 days", "Within 60 days", "Within 90 days"]
    }
  ],
  new_program_location: [
    {
      id: "program_type",
      question: "What type of program or location?",
      type: "choice",
      options: ["Group home", "Day program facility", "Administrative office", "Second site for current service", "New program type"]
    },
    {
      id: "property_status",
      question: "Have you identified a property?",
      type: "choice",
      options: ["Yes, ready to go", "Yes, needs renovation", "Looking at options", "No, just exploring"]
    },
    {
      id: "individuals_waiting",
      question: "How many individuals are waiting for this?",
      type: "choice",
      options: ["1-3 individuals", "4-6 individuals", "7-10 individuals", "10+ individuals"]
    },
    {
      id: "timeline",
      question: "What's your ideal timeline to open?",
      type: "choice",
      options: ["1-3 months", "3-6 months", "6-12 months", "Flexible"]
    }
  ],
  citation_response: [
    {
      id: "citation_area",
      question: "What area was the citation in?",
      type: "choice",
      options: ["Documentation/records", "Medication administration", "Staffing ratios", "Training requirements", "Physical environment", "Rights violations"]
    },
    {
      id: "proposed_solution",
      question: "What solution are you considering?",
      type: "choice",
      options: ["New technology system", "Additional training", "Policy updates", "Staffing changes", "Physical modifications", "Not sure yet"]
    },
    {
      id: "citation_severity",
      question: "How serious was the citation?",
      type: "choice",
      options: ["Minor documentation issue", "Moderate concern", "Serious violation", "Pattern of issues"]
    },
    {
      id: "deadline",
      question: "When is your correction deadline?",
      type: "choice",
      options: ["Immediate", "Within 30 days", "Within 60 days", "No specific deadline"]
    }
  ]
};

export function IdeaDescriptionAssistant({ category, onDescriptionGenerated, onClose }: IdeaDescriptionAssistantProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [textInput, setTextInput] = useState("");

  const questions = CATEGORY_QUESTIONS[category] || CATEGORY_QUESTIONS.new_service;
  const currentQuestion = questions[currentStep];
  const isLastStep = currentStep === questions.length - 1;

  const handleAnswer = (value: string) => {
    setAnswers(prev => ({ ...prev, [currentQuestion.id]: value }));
  };

  const handleNext = async () => {
    if (currentQuestion.type === "text") {
      setAnswers(prev => ({ ...prev, [currentQuestion.id]: textInput }));
      setTextInput("");
    }

    if (isLastStep) {
      await generateDescription();
    } else {
      setCurrentStep(prev => prev + 1);
    }
  };

  const generateDescription = async () => {
    setIsGenerating(true);
    
    const finalAnswers = {
      ...answers,
      ...(currentQuestion.type === "text" ? { [currentQuestion.id]: textInput } : {})
    };

    try {
      const { data, error } = await supabase.functions.invoke("compliance-ai", {
        body: {
          prompt: `Generate a clear, professional description for an Ohio DD provider's business idea based on these details:

Category: ${category}
Details:
${Object.entries(finalAnswers).map(([key, value]) => `- ${key.replace(/_/g, " ")}: ${value}`).join("\n")}

Write a 2-3 sentence description that:
1. Clearly states what they want to do
2. Mentions the scale/scope
3. Notes any relevant experience or resources they have
4. Is written in first person (we/our)

Return ONLY the description text, no explanations or headers.`,
          context: "idea_description_helper"
        }
      });

      if (error) throw error;

      const description = data.response || data.text || "";
      onDescriptionGenerated(description.trim());
      toast.success("Description generated! Review and adjust as needed.");
    } catch (err) {
      console.error("Error generating description:", err);
      // Fallback to template-based generation
      const fallbackDescription = generateFallbackDescription(category, finalAnswers);
      onDescriptionGenerated(fallbackDescription);
      toast.success("Description created from your answers.");
    } finally {
      setIsGenerating(false);
    }
  };

  const generateFallbackDescription = (category: string, answers: Record<string, string>): string => {
    switch (category) {
      case "new_service":
        return `We want to start offering ${answers.service_type || "new services"} in ${answers.target_county || "our area"}. ${answers.demand_source === "Family requests" ? "We've had requests from families" : "We see demand"} for this service. ${answers.current_capacity === "Yes, multiple staff" ? "We have experienced staff ready" : "We would need to build our team"}.`;
      
      case "expand_county":
        return `We currently serve individuals in our home county and want to expand into ${answers.target_county || "a new county"}. We've had ${answers.referral_count || "several"} referrals from that area. We would offer ${answers.current_services === "Same as current" ? "the same services we currently provide" : "targeted services for that region"}.`;
      
      case "staffing_change":
        return `We're considering ${answers.change_type || "changes to our staffing model"} to address ${answers.current_problem || "operational challenges"}. This would affect ${answers.staff_affected || "several staff members"} and we'd like to implement it ${answers.implementation || "soon"}.`;
      
      case "new_program_location":
        return `We want to open a ${answers.program_type || "new location"}. ${answers.property_status === "Yes, ready to go" ? "We've identified a suitable property" : "We're exploring property options"}. We have ${answers.individuals_waiting || "individuals"} waiting for this program.`;
      
      case "citation_response":
        return `We received a citation for ${answers.citation_area || "compliance"} issues. We're considering ${answers.proposed_solution || "corrective measures"} to address this. The correction is needed ${answers.deadline || "soon"} and we want to prevent future issues.`;
      
      default:
        return `We're exploring a new business initiative. ${Object.values(answers).slice(0, 2).join(". ")}.`;
    }
  };

  return (
    <Card className="border-primary/30 bg-primary/5">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-primary" />
            <CardTitle className="text-base">Ask FLO</CardTitle>
            <span className="text-xs text-muted-foreground">Focused Leadership Outcomes</span>
          </div>
          <Badge variant="outline" className="text-xs">
            {currentStep + 1} / {questions.length}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isGenerating ? (
          <div className="text-center py-8">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-3 text-primary" />
            <p className="text-sm text-muted-foreground">Generating your description...</p>
          </div>
        ) : (
          <>
            <p className="font-medium">{currentQuestion.question}</p>
            
            {currentQuestion.type === "choice" && currentQuestion.options && (
              <RadioGroup 
                value={answers[currentQuestion.id]} 
                onValueChange={handleAnswer}
                className="space-y-2"
              >
                {currentQuestion.options.map(option => (
                  <div 
                    key={option}
                    className={`flex items-center space-x-3 p-3 rounded-lg border transition-all cursor-pointer ${
                      answers[currentQuestion.id] === option 
                        ? "border-primary bg-primary/10" 
                        : "border-border hover:border-primary/50"
                    }`}
                    onClick={() => handleAnswer(option)}
                  >
                    <RadioGroupItem value={option} id={option} />
                    <Label htmlFor={option} className="cursor-pointer flex-1 text-sm">
                      {option}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            )}
            
            {currentQuestion.type === "text" && (
              <Input
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder={currentQuestion.placeholder}
                className="bg-background"
              />
            )}

            <div className="flex gap-2 pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleNext}
                disabled={currentQuestion.type === "choice" ? !answers[currentQuestion.id] : !textInput.trim()}
                className="gap-1 flex-1"
              >
                {isLastStep ? (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Generate Description
                  </>
                ) : (
                  <>
                    Next
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
