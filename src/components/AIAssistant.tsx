import { useState, useRef, useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import {
  MessageCircle,
  Lightbulb,
  FileText,
  Send,
  Loader2,
  Bot,
  User,
  X,
  Sparkles,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { VoiceRecorder } from "@/components/VoiceRecorder";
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

interface Recommendation {
  priority: "high" | "medium" | "low";
  title: string;
  description: string;
  risk: string;
  opportunity: string;
}

interface ContextualPrompt {
  label: string;
  prompt: string;
}

interface AIAssistantProps {
  context?: {
    sitePrepProgress?: number;
    trainingStatus?: { current: number; expiring: number; expired: number };
    recentLogs?: number;
  };
  onReportGenerated?: (report: string) => void;
}

// Context-aware prompts based on current page
const PAGE_PROMPTS: Record<string, ContextualPrompt[]> = {
  "/billable-services": [
    { label: "Rate Guide", prompt: "What are the current Ohio DODD billing rates for HPC services?" },
    { label: "EVV Help", prompt: "How do I ensure my EVV records match my billing claims?" },
    { label: "Denial Tips", prompt: "What are the most common claim denial reasons and how to avoid them?" },
    { label: "MITS Guide", prompt: "Walk me through submitting a claim in the MITS portal." },
  ],
  "/site-prep": [
    { label: "Checklist", prompt: "What are the essential items to prepare before a DODD site visit?" },
    { label: "Documentation", prompt: "What documentation should I have ready for surveyors?" },
    { label: "Common Issues", prompt: "What are the most common citations during site visits?" },
    { label: "Timeline", prompt: "How far in advance should I start preparing for a site visit?" },
  ],
  "/training-matrix": [
    { label: "Requirements", prompt: "What are the mandatory training requirements for DSP staff?" },
    { label: "Renewals", prompt: "Which trainings need annual renewal and how do I track them?" },
    { label: "Empathy Training", prompt: "Tell me about the DODD Empathy Training requirements." },
    { label: "CPR/First Aid", prompt: "What are the CPR and First Aid certification requirements?" },
  ],
  "/snapshot": [
    { label: "Improve Score", prompt: "How can I improve my compliance snapshot score?" },
    { label: "Red Flags", prompt: "What red flags should I address immediately in my snapshot?" },
    { label: "Best Practices", prompt: "What are best practices for maintaining green status across all domains?" },
  ],
  "/compliance-calendar": [
    { label: "Deadlines", prompt: "What are the key compliance deadlines I should track this month?" },
    { label: "Recurring", prompt: "What recurring compliance events should I add to my calendar?" },
    { label: "Reminders", prompt: "How far in advance should I set reminders for important deadlines?" },
  ],
  "/poc-helper": [
    { label: "POC Writing", prompt: "How do I write an effective Plan of Correction?" },
    { label: "Root Cause", prompt: "Help me identify root causes for common citations." },
    { label: "Verification", prompt: "What verification methods are acceptable for POC compliance?" },
  ],
  "/dodd-changes": [
    { label: "Recent Changes", prompt: "What are the most recent Ohio DODD rule changes I should know about?" },
    { label: "Impact", prompt: "How do recent DODD changes affect my agency operations?" },
    { label: "Compliance", prompt: "What steps should I take to comply with new DODD regulations?" },
  ],
  "/certification-tracker": [
    { label: "Expiring Soon", prompt: "How do I manage staff certifications that are expiring soon?" },
    { label: "Requirements", prompt: "What certifications are required for different staff positions?" },
    { label: "Tracking Tips", prompt: "What's the best way to track staff certification renewals?" },
  ],
  "/video-library": [
    { label: "Training Videos", prompt: "What training videos are recommended for new DSP staff?" },
    { label: "Compliance", prompt: "Which videos cover DODD compliance requirements?" },
    { label: "Best Topics", prompt: "What are the most important training topics for my team?" },
  ],
  "/evaluate": [
    { label: "New Service Ideas", prompt: "What should I consider before launching a new DODD service like Adult Day or Remote Support?" },
    { label: "Expansion Risks", prompt: "What are the compliance risks when expanding to a new county in Ohio?" },
    { label: "Staffing Changes", prompt: "What compliance considerations apply when restructuring my staffing model?" },
    { label: "Citation Response", prompt: "How should I approach implementing a major change after receiving a citation?" },
  ],
  default: [
    { label: "Getting Started", prompt: "What should a new Ohio DODD provider focus on first?" },
    { label: "Compliance Tips", prompt: "What are the top 5 compliance tips for DODD providers?" },
    { label: "Common Mistakes", prompt: "What are common compliance mistakes to avoid?" },
  ],
};

export function AIAssistant({ context, onReportGenerated }: AIAssistantProps) {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("chat");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hi! I'm your compliance assistant. Ask me anything about Ohio DODD regulations, site visit preparation, or documentation requirements.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [reportInput, setReportInput] = useState({ type: "", location: "", notes: "" });
  const [generatedReport, setGeneratedReport] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // Get contextual prompts based on current page
  const contextualPrompts = useMemo(() => {
    const path = location.pathname;
    return PAGE_PROMPTS[path] || PAGE_PROMPTS.default;
  }, [location.pathname]);

  const handleVoiceTranscript = (text: string) => {
    setInput(prev => prev + (prev ? " " : "") + text);
  };

  const handlePromptClick = (prompt: string) => {
    setInput(prompt);
  };

  // Listen for custom events to open assistant (with optional prompt)
  useEffect(() => {
    const handleOpenAssistant = (e: Event) => {
      setIsOpen(true);
      const customEvent = e as CustomEvent<{ prompt?: string }>;
      if (customEvent.detail?.prompt) {
        setInput(customEvent.detail.prompt);
      }
    };
    window.addEventListener('open-ai-assistant', handleOpenAssistant);
    window.addEventListener('openAIAssistant', handleOpenAssistant);
    return () => {
      window.removeEventListener('open-ai-assistant', handleOpenAssistant);
      window.removeEventListener('openAIAssistant', handleOpenAssistant);
    };
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke("compliance-ai", {
        body: {
          type: "chat",
          messages: [...messages, { role: "user", content: userMessage }],
        },
      });

      if (error) throw error;

      setMessages(prev => [...prev, { role: "assistant", content: data.content }]);
    } catch (error: any) {
      console.error("AI error:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to get response. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getRecommendations = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("compliance-ai", {
        body: {
          type: "recommendations",
          context,
        },
      });

      if (error) throw error;

      // Parse JSON from response
      const jsonMatch = data.content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        setRecommendations(parsed);
      }
    } catch (error: any) {
      console.error("Recommendations error:", error);
      toast({
        title: "Error",
        description: "Failed to get recommendations. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const generateReport = async () => {
    if (!reportInput.type || !reportInput.location) {
      toast({
        title: "Missing Information",
        description: "Please select a report type and enter a location.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("compliance-ai", {
        body: {
          type: "report",
          reportData: reportInput,
        },
      });

      if (error) throw error;

      setGeneratedReport(data.content);
      if (onReportGenerated) {
        onReportGenerated(data.content);
      }
    } catch (error: any) {
      console.error("Report error:", error);
      toast({
        title: "Error",
        description: "Failed to generate report. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const priorityColors = {
    high: "bg-traffic-red/10 text-traffic-red border-traffic-red/30",
    medium: "bg-traffic-yellow/10 text-traffic-yellow border-traffic-yellow/30",
    low: "bg-traffic-green/10 text-traffic-green border-traffic-green/30",
  };

  if (!isOpen) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 h-14 w-14 rounded-full bg-gold text-navy shadow-lg hover:bg-gold/90 z-50"
            size="icon"
            data-ai-assistant-trigger
          >
            <Sparkles className="h-6 w-6" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="left">
          <p>AI Compliance Assistant</p>
        </TooltipContent>
      </Tooltip>
    );
  }

  return (
    <Card className="fixed bottom-6 right-6 w-[400px] max-w-[calc(100vw-48px)] h-[650px] max-h-[calc(100vh-100px)] shadow-2xl z-50 flex flex-col overflow-visible">
      <CardHeader className="bg-navy text-white rounded-t-lg py-3 px-4 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-gold" />
            <CardTitle className="text-base">Compliance Assistant</CardTitle>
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

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
        <TabsList className="grid w-full grid-cols-3 rounded-none border-b flex-shrink-0">
          <TabsTrigger value="chat" className="gap-1 text-xs">
            <MessageCircle className="h-3 w-3" />
            Chat
          </TabsTrigger>
          <TabsTrigger value="recommendations" className="gap-1 text-xs">
            <Lightbulb className="h-3 w-3" />
            Insights
          </TabsTrigger>
          <TabsTrigger value="report" className="gap-1 text-xs">
            <FileText className="h-3 w-3" />
            Report
          </TabsTrigger>
        </TabsList>

        <TabsContent value="chat" className="flex-1 flex flex-col m-0 min-h-0">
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
                    <div className="h-7 w-7 rounded-full bg-navy flex items-center justify-center flex-shrink-0">
                      <Bot className="h-4 w-4 text-gold" />
                    </div>
                  )}
                  <div
                    className={cn(
                      "max-w-[80%] rounded-lg px-3 py-2 text-sm",
                      msg.role === "user"
                        ? "bg-navy text-white"
                        : "bg-muted"
                    )}
                  >
                    {msg.role === "assistant" ? (
                      <div className="space-y-3">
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
                        <div className="flex justify-end mt-2 pt-2 border-t border-border/50">
                          <TextToSpeech text={msg.content} className="h-7 w-7" />
                        </div>
                      </div>
                    ) : (
                      msg.content
                    )}
                  </div>
                  {msg.role === "user" && (
                    <div className="h-7 w-7 rounded-full bg-gold flex items-center justify-center flex-shrink-0">
                      <User className="h-4 w-4 text-navy" />
                    </div>
                  )}
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-2">
                  <div className="h-7 w-7 rounded-full bg-navy flex items-center justify-center">
                    <Bot className="h-4 w-4 text-gold" />
                  </div>
                  <div className="bg-muted rounded-lg px-3 py-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
          <div className="p-3 border-t flex-shrink-0 space-y-2">
            {/* Contextual Quick Prompts */}
            <div className="flex flex-wrap gap-1">
              {contextualPrompts.map((prompt, i) => (
                <Button
                  key={i}
                  variant="outline"
                  size="sm"
                  className="h-6 text-xs gap-1 bg-gold/5 border-gold/30 hover:bg-gold/10 text-foreground px-2"
                  onClick={() => handlePromptClick(prompt.prompt)}
                >
                  <Zap className="w-3 h-3 text-gold" />
                  {prompt.label}
                </Button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex flex-col gap-2"
            >
              <div className="flex gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about compliance..."
                  disabled={isLoading}
                  className="flex-1 h-9"
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={isLoading || !input.trim()}
                  className="bg-gold text-navy hover:bg-gold/90 h-9 w-9"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex justify-between items-center">
                <VoiceRecorder onTranscript={handleVoiceTranscript} />
                <span className="text-xs text-muted-foreground">Speak or type</span>
              </div>
            </form>
          </div>
        </TabsContent>

        <TabsContent value="recommendations" className="flex-1 overflow-hidden m-0">
          <ScrollArea className="h-full p-4">
            {recommendations.length === 0 ? (
              <div className="text-center py-8">
                <Lightbulb className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-sm text-muted-foreground mb-4">
                  Get AI-powered recommendations based on your current compliance status.
                </p>
                <Button
                  onClick={getRecommendations}
                  disabled={isLoading}
                  className="bg-gold text-navy hover:bg-gold/90"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Sparkles className="h-4 w-4 mr-2" />
                  )}
                  Get Recommendations
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {recommendations.map((rec, i) => (
                  <Card key={i} className="p-3">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h4 className="font-medium text-sm">{rec.title}</h4>
                      <Badge variant="outline" className={priorityColors[rec.priority]}>
                        {rec.priority}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">{rec.description}</p>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-traffic-red/5 p-2 rounded">
                        <span className="font-medium text-traffic-red">Risk:</span>
                        <p className="text-muted-foreground">{rec.risk}</p>
                      </div>
                      <div className="bg-traffic-green/5 p-2 rounded">
                        <span className="font-medium text-traffic-green">Opportunity:</span>
                        <p className="text-muted-foreground">{rec.opportunity}</p>
                      </div>
                    </div>
                  </Card>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={getRecommendations}
                  disabled={isLoading}
                  className="w-full"
                >
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Refresh"}
                </Button>
              </div>
            )}
          </ScrollArea>
        </TabsContent>

        <TabsContent value="report" className="flex-1 overflow-hidden m-0">
          <ScrollArea className="h-full p-4">
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Report Type</label>
                <select
                  value={reportInput.type}
                  onChange={(e) => setReportInput(prev => ({ ...prev, type: e.target.value }))}
                  className="w-full mt-1 p-2 border rounded-md text-sm"
                >
                  <option value="">Select type...</option>
                  <option value="Home visit">Home Visit</option>
                  <option value="File audit">File Audit</option>
                  <option value="Medication check">Medication Check</option>
                  <option value="Internal monitoring">Internal Monitoring</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">Location</label>
                <Input
                  value={reportInput.location}
                  onChange={(e) => setReportInput(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="Enter location..."
                  className="mt-1"
                />
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Your Notes</label>
                  <VoiceRecorder 
                    onTranscript={(text) => setReportInput(prev => ({ ...prev, notes: prev.notes + (prev.notes ? " " : "") + text }))} 
                    className="scale-90"
                  />
                </div>
                <textarea
                  value={reportInput.notes}
                  onChange={(e) => setReportInput(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Enter your observations and notes or use voice input..."
                  className="w-full mt-1 p-2 border rounded-md text-sm min-h-[100px]"
                />
              </div>
              <Button
                onClick={generateReport}
                disabled={isLoading}
                className="w-full bg-gold text-navy hover:bg-gold/90"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <FileText className="h-4 w-4 mr-2" />
                )}
                Generate Report
              </Button>

              {generatedReport && (
                <Card className="mt-4 p-3 bg-muted/50">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-sm">Generated Report</h4>
                    <TextToSpeech text={generatedReport} />
                  </div>
                  <div className="text-xs whitespace-pre-wrap">{generatedReport}</div>
                  <div className="flex gap-2 mt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        navigator.clipboard.writeText(generatedReport);
                        toast({ title: "Copied to clipboard" });
                      }}
                    >
                      Copy Report
                    </Button>
                    <TextToSpeech text={generatedReport} variant="button" label="Listen" />
                  </div>
                </Card>
              )}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </Card>
  );
}
