import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { ComplianceQuestion } from "@/complianceContent";
import { cn } from "@/lib/utils";
import { Check, X, HelpCircle } from "lucide-react";

type Answer = "yes" | "no" | "unsure" | null;

interface QuestionCardProps {
  question: ComplianceQuestion;
  answer: Answer;
  onAnswer: (answer: Answer) => void;
  questionNumber: number;
  totalQuestions: number;
}

export function QuestionCard({
  question,
  answer,
  onAnswer,
  questionNumber,
  totalQuestions,
}: QuestionCardProps) {
  return (
    <Card className="w-full max-w-2xl mx-auto overflow-hidden animate-scale-in">
      <div className="h-1 bg-muted">
        <div 
          className="h-full bg-accent transition-all duration-500"
          style={{ width: `${(questionNumber / totalQuestions) * 100}%` }}
        />
      </div>
      
      <CardHeader className="text-center pb-4">
        <span className="text-sm font-medium text-muted-foreground">
          Question {questionNumber} of {totalQuestions}
        </span>
        <CardTitle className="text-xl md:text-2xl font-display leading-relaxed">
          {question.text}
        </CardTitle>
        {question.hint && (
          <CardDescription className="text-muted-foreground italic">
            💡 {question.hint}
          </CardDescription>
        )}
      </CardHeader>
      
      <CardContent>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button
            variant={answer === "yes" ? "gold" : "outline"}
            size="lg"
            onClick={() => onAnswer("yes")}
            className={cn(
              "flex-1 sm:flex-initial min-w-[140px] gap-2 transition-all",
              answer === "yes" && "scale-105"
            )}
          >
            <Check className="w-5 h-5" />
            Yes
          </Button>
          
          <Button
            variant={answer === "unsure" ? "gold" : "outline"}
            size="lg"
            onClick={() => onAnswer("unsure")}
            className={cn(
              "flex-1 sm:flex-initial min-w-[140px] gap-2 transition-all",
              answer === "unsure" && "scale-105"
            )}
          >
            <HelpCircle className="w-5 h-5" />
            Unsure
          </Button>
          
          <Button
            variant={answer === "no" ? "gold" : "outline"}
            size="lg"
            onClick={() => onAnswer("no")}
            className={cn(
              "flex-1 sm:flex-initial min-w-[140px] gap-2 transition-all",
              answer === "no" && "scale-105"
            )}
          >
            <X className="w-5 h-5" />
            No
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
