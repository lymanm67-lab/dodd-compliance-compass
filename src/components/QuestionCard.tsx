import { useState, useCallback, useRef, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { ComplianceQuestion } from "@/complianceContent";
import { cn } from "@/lib/utils";
import { Check, X, HelpCircle, ExternalLink, Volume2, VolumeX, CheckCircle2 } from "lucide-react";

type Answer = "yes" | "no" | "unsure" | null;

interface QuestionCardProps {
  question: ComplianceQuestion;
  answer: Answer;
  onAnswer: (answer: Answer) => void;
  questionNumber: number;
  totalQuestions: number;
  autoRead?: boolean;
}

export function QuestionCard({
  question,
  answer,
  onAnswer,
  questionNumber,
  totalQuestions,
  autoRead = true,
}: QuestionCardProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const hasAutoReadRef = useRef(false);

  // Speak the question and instructions
  const speakInstructions = useCallback(() => {
    if (!window.speechSynthesis) return;
    
    window.speechSynthesis.cancel();
    
    const text = `Question ${questionNumber} of ${totalQuestions}. ${question.text}. ${question.hint || ""} Click Yes, Unsure, or No to answer.`;
    const utterance = new SpeechSynthesisUtterance(text);
    utteranceRef.current = utterance;
    
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => v.lang.startsWith("en")) || voices[0];
    if (preferredVoice) utterance.voice = preferredVoice;
    
    utterance.rate = 0.95;
    utterance.onstart = () => setIsPlaying(true);
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);
    
    window.speechSynthesis.speak(utterance);
  }, [questionNumber, totalQuestions, question.text, question.hint]);

  const stopSpeaking = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
  }, []);

  // Auto-read question when it changes
  useEffect(() => {
    if (autoRead && !hasAutoReadRef.current) {
      // Small delay to let voices load on first render
      const timer = setTimeout(() => {
        speakInstructions();
      }, 300);
      hasAutoReadRef.current = true;
      return () => clearTimeout(timer);
    }
  }, []);

  // Reset auto-read flag and speak when question changes
  useEffect(() => {
    if (autoRead) {
      hasAutoReadRef.current = false;
      const timer = setTimeout(() => {
        speakInstructions();
        hasAutoReadRef.current = true;
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [question.id, autoRead, speakInstructions]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  return (
    <Card className="w-full max-w-2xl mx-auto overflow-hidden animate-scale-in">
      <div className="h-1 bg-muted">
        <div 
          className="h-full bg-accent transition-all duration-500"
          style={{ width: `${(questionNumber / totalQuestions) * 100}%` }}
        />
      </div>
      
      <CardHeader className="text-center pb-4">
        <div className="flex items-center justify-center gap-2 mb-2">
          <span className="text-sm font-medium text-muted-foreground">
            Question {questionNumber} of {totalQuestions}
          </span>
          {question.oacReference && (
            <a
              href={`https://codes.ohio.gov/ohio-administrative-code/rule-${question.oacReference.replace("OAC ", "").replace(/\(.*\)/, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
            >
              <Badge variant="outline" className="text-xs gap-1 hover:bg-accent/10 cursor-pointer">
                {question.oacReference}
                <ExternalLink className="w-3 h-3" />
              </Badge>
            </a>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={isPlaying ? stopSpeaking : speakInstructions}
            title={isPlaying ? "Stop reading" : "Read question aloud"}
          >
            {isPlaying ? (
              <VolumeX className="h-4 w-4 text-muted-foreground" />
            ) : (
              <Volume2 className="h-4 w-4 text-muted-foreground" />
            )}
          </Button>
        </div>
        <CardTitle className="text-xl md:text-2xl font-display leading-relaxed">
          {question.text}
        </CardTitle>
        {question.hint && (
          <CardDescription className="text-muted-foreground italic">
            💡 {question.hint}
          </CardDescription>
        )}
        <p className="text-xs text-muted-foreground mt-2">
          👆 Click the button below that best describes your situation
        </p>
      </CardHeader>
      
      <CardContent>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button
            variant={answer === "yes" ? "gold" : "outline"}
            size="lg"
            onClick={() => onAnswer("yes")}
            className={cn(
              "flex-1 sm:flex-initial min-w-[140px] gap-2 transition-all",
              answer === "yes" && "scale-105 ring-2 ring-accent ring-offset-2"
            )}
          >
            {answer === "yes" ? <CheckCircle2 className="w-5 h-5" /> : <Check className="w-5 h-5" />}
            Yes
          </Button>
          
          <Button
            variant={answer === "unsure" ? "gold" : "outline"}
            size="lg"
            onClick={() => onAnswer("unsure")}
            className={cn(
              "flex-1 sm:flex-initial min-w-[140px] gap-2 transition-all",
              answer === "unsure" && "scale-105 ring-2 ring-accent ring-offset-2"
            )}
          >
            {answer === "unsure" ? <CheckCircle2 className="w-5 h-5" /> : <HelpCircle className="w-5 h-5" />}
            Unsure
          </Button>
          
          <Button
            variant={answer === "no" ? "gold" : "outline"}
            size="lg"
            onClick={() => onAnswer("no")}
            className={cn(
              "flex-1 sm:flex-initial min-w-[140px] gap-2 transition-all",
              answer === "no" && "scale-105 ring-2 ring-accent ring-offset-2"
            )}
          >
            {answer === "no" ? <CheckCircle2 className="w-5 h-5" /> : <X className="w-5 h-5" />}
            No
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
