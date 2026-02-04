import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import {
  Bot,
  Send,
  Loader2,
  User,
  X,
  Sparkles,
  Zap,
  Target,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { TextToSpeech } from "@/components/TextToSpeech";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface FloAICoachProps {
  context?: string;
  suggestedPrompts?: { label: string; prompt: string }[];
}

const DEFAULT_PROMPTS = [
  { label: "Intent Ideas", prompt: "Help me write a clear I WILL intent statement for improving my agency's compliance documentation." },
  { label: "Why Statement", prompt: "Help me articulate why improving staff training matters to my agency and the individuals we serve." },
  { label: "Action Steps", prompt: "What specific implementation steps should I take to reduce documentation errors?" },
  { label: "Resources", prompt: "What learning resources and support would help me achieve my compliance goals?" },
];

// FLO = Focused Leadership Outcomes
export function FloAICoach({ context, suggestedPrompts = DEFAULT_PROMPTS }: FloAICoachProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hi! I'm FLO, your Focused Leadership Outcomes coach. I'm here to help you craft meaningful I WILL commitments. What would you like to work on today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Listen for custom events to open FLO (with optional prompt)
  useEffect(() => {
    const handleOpenFlo = (e: Event) => {
      setIsOpen(true);
      const customEvent = e as CustomEvent<{ prompt?: string }>;
      if (customEvent.detail?.prompt) {
        setInput(customEvent.detail.prompt);
      }
    };
    window.addEventListener('open-flo-assistant', handleOpenFlo);
    return () => {
      window.removeEventListener('open-flo-assistant', handleOpenFlo);
    };
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handlePromptClick = (prompt: string) => {
    setInput(prompt);
  };

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);

    try {
      // Enhance prompt with I WILL context
      const enhancedMessages = [
        ...messages,
        { 
          role: "user" as const, 
          content: `Context: I'm working on creating I WILL commitments using the framework (Intent, Why, Implement, Learn, Launch) for DODD agency leadership.
          
My question: ${userMessage}` 
        }
      ];

      const { data, error } = await supabase.functions.invoke("compliance-ai", {
        body: {
          type: "chat",
          messages: enhancedMessages,
        },
      });

      if (error) throw error;

      setMessages(prev => [...prev, { role: "assistant", content: data.content }]);
    } catch (error: any) {
      console.error("FLO AI error:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to get response. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            onClick={() => setIsOpen(true)}
            className="fixed bottom-24 right-6 h-12 w-12 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg hover:from-emerald-600 hover:to-teal-700 z-40"
            size="icon"
            data-flo-assistant-trigger
          >
            <Target className="h-5 w-5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="left">
          <p>FLO - Leadership Coach</p>
        </TooltipContent>
      </Tooltip>
    );
  }

  return (
    <Card className="fixed bottom-24 right-6 w-[380px] max-w-[calc(100vw-48px)] h-[500px] max-h-[calc(100vh-150px)] shadow-2xl z-40 flex flex-col overflow-visible border-emerald-500/30">
      <CardHeader className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-t-lg py-3 px-4 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-white/20 flex items-center justify-center">
              <Target className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                FLO
                <Badge variant="secondary" className="text-[10px] bg-white/20 text-white border-0">
                  AI Coach
                </Badge>
              </CardTitle>
              <p className="text-xs text-white/80">Focused Leadership Outcomes</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsOpen(false)}
            className="h-8 w-8 text-white hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>

      <div className="flex-1 flex flex-col overflow-hidden">
        <ScrollArea className="flex-1 p-4 min-h-0" ref={scrollRef}>
          <div className="space-y-4">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={cn(
                  "flex gap-2",
                  msg.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                {msg.role === "assistant" && (
                  <div className="h-7 w-7 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center flex-shrink-0">
                    <Target className="h-3.5 w-3.5 text-white" />
                  </div>
                )}
                <div
                  className={cn(
                    "max-w-[80%] rounded-lg px-3 py-2 text-sm",
                    msg.role === "user"
                      ? "bg-emerald-600 text-white"
                      : "bg-muted"
                  )}
                >
                  {msg.role === "assistant" ? (
                    <div className="space-y-2">
                      <div className="flex items-center gap-1 pb-1 border-b border-border/50">
                        <TextToSpeech text={msg.content} className="h-6 w-6" />
                        <span className="text-xs text-muted-foreground">Listen</span>
                      </div>
                      {msg.content.split(/\n\n+/).map((paragraph, pIdx) => (
                        <p key={pIdx} className="leading-relaxed">
                          {paragraph.split('\n').map((line, lIdx, arr) => (
                            <span key={lIdx}>
                              {line}
                              {lIdx < arr.length - 1 && <br />}
                            </span>
                          ))}
                        </p>
                      ))}
                    </div>
                  ) : (
                    msg.content
                  )}
                </div>
                {msg.role === "user" && (
                  <div className="h-7 w-7 rounded-full bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center flex-shrink-0">
                    <User className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-2">
                <div className="h-7 w-7 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                  <Target className="h-3.5 w-3.5 text-white" />
                </div>
                <div className="bg-muted rounded-lg px-3 py-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="p-3 border-t flex-shrink-0 space-y-2">
          {/* Quick Prompts */}
          <div className="flex flex-wrap gap-1">
            {suggestedPrompts.map((prompt, i) => (
              <Button
                key={i}
                variant="outline"
                size="sm"
                className="h-6 text-xs gap-1 bg-emerald-500/5 border-emerald-500/30 hover:bg-emerald-500/10 text-foreground px-2"
                onClick={() => handlePromptClick(prompt.prompt)}
              >
                <Zap className="w-3 h-3 text-emerald-500" />
                {prompt.label}
              </Button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex gap-2"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask FLO for help..."
              disabled={isLoading}
              className="flex-1 h-9"
            />
            <Button
              type="submit"
              size="icon"
              disabled={isLoading || !input.trim()}
              className="bg-emerald-600 text-white hover:bg-emerald-700 h-9 w-9"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </Card>
  );
}
